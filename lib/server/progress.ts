import { q } from "./db";

export const SITES = ["cantus", "polyphony", "etude", "reel", "chorale"] as const;
export type Site = (typeof SITES)[number];

type Ev = {
  site: Site; kind: string; piece: string; piece_title: string | null; segment: string | null;
  score: number | null; mastered: boolean; meta: Record<string, unknown> | null; created_at: string;
};

const PASS = 0.7;
const TZ = "America/New_York";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });

export type Req = { label: string; dept: string; href: string; have: number; need: number; soon?: boolean };
export type LevelProgress = { n: number; name: string; reqs: Req[]; done: boolean; pct: number };
export type Badge = { id: string; name: string; desc: string; earned: boolean };

export async function summarize(userId: string) {
  const events = await q<Ev>(
    `select site, kind, piece, piece_title, segment, score, mastered, meta, created_at
     from progress_events where user_id = $1 order by created_at desc limit 20000`,
    [userId],
  );
  const titles = new Map<string, string>();
  for (const e of events) if (e.piece_title) titles.set(`${e.site}:${e.piece}`, e.piece_title);
  const title = (site: string, piece: string) => titles.get(`${site}:${piece}`) ?? piece;
  const totalOf = (site: string, piece: string) => {
    for (const e of events) if (e.site === site && e.piece === piece && typeof e.meta?.total === "number") return e.meta.total as number;
    return null;
  };

  // --- Cantus
  const c = events.filter((e) => e.site === "cantus");
  const cChants = new Set(c.map((e) => e.piece));
  const cPhrases = new Set(c.filter((e) => e.segment != null).map((e) => `${e.piece}:${e.segment}`));
  const cSungByPiece = new Map<string, Set<string>>();
  for (const e of c) if (e.kind === "sing" && e.mastered && e.segment != null) {
    if (!cSungByPiece.has(e.piece)) cSungByPiece.set(e.piece, new Set());
    cSungByPiece.get(e.piece)!.add(e.segment);
  }
  const cSung = [...cSungByPiece.values()].reduce((a, s) => a + s.size, 0);
  const cChantComplete = [...cSungByPiece.entries()].filter(([p, s]) => { const t = totalOf("cantus", p); return t != null && s.size >= t; }).length;

  // --- Polyphony
  const p = events.filter((e) => e.site === "polyphony");
  const pSing = p.filter((e) => e.kind === "singback" && e.score != null);
  const pPassed = new Map<string, Set<string>>(); // piece|part -> phrases passed
  const pParts = new Set<string>();
  for (const e of pSing) {
    const part = String(e.meta?.part ?? "?");
    pParts.add(part);
    if ((e.score ?? 0) >= PASS && e.segment != null && e.segment !== "all") {
      const k = `${e.piece}|${part}`;
      if (!pPassed.has(k)) pPassed.set(k, new Set());
      pPassed.get(k)!.add(e.segment);
    }
  }
  const pPassedPhrases = new Set<string>();
  for (const [k, s] of pPassed) for (const seg of s) pPassedPhrases.add(`${k.split("|")[0]}:${seg}`);
  const pBest = pSing.length ? Math.max(...pSing.map((e) => e.score ?? 0)) : null;
  const pAvg = pSing.length ? pSing.reduce((a, e) => a + (e.score ?? 0), 0) / pSing.length : null;
  const pWorkComplete = [...pPassed.entries()].filter(([k, s]) => { const t = totalOf("polyphony", k.split("|")[0]); return t != null && s.size >= t; }).length;

  // --- Etude
  const et = events.filter((e) => e.site === "etude");
  const eByPiece = new Map<string, Set<string>>();
  for (const e of et) if (e.mastered && e.segment != null) {
    if (!eByPiece.has(e.piece)) eByPiece.set(e.piece, new Set());
    eByPiece.get(e.piece)!.add(e.segment);
  }
  const eMastered = [...eByPiece.values()].reduce((a, s) => a + s.size, 0);
  const ePiecesComplete = [...eByPiece.entries()].filter(([pc, s]) => { const t = totalOf("etude", pc); return t != null && s.size >= t; }).length;

  // --- Streak
  const days = new Set(events.map((e) => dayKey(new Date(e.created_at))));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setTime(cursor.getTime() - 86400_000);
  while (days.has(dayKey(cursor))) { streak++; cursor.setTime(cursor.getTime() - 86400_000); }
  let best = 0, run = 0, prev: string | null = null;
  for (const d of [...days].sort()) {
    const expected = prev ? dayKey(new Date(new Date(prev + "T12:00:00Z").getTime() + 86400_000)) : null;
    run = prev && d === expected ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  const last7: { day: string; n: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const k = dayKey(new Date(Date.now() - i * 86400_000));
    last7.push({ day: k, n: events.filter((e) => dayKey(new Date(e.created_at)) === k).length });
  }

  // --- Levels
  const C = "https://cantus.sagadoglabs.com", P = "https://polyphony.sagadoglabs.com", E = "https://etude.sagadoglabs.com";
  const lv = (n: number, name: string, reqs: Req[]): LevelProgress => {
    const real = reqs.filter((r) => !r.soon);
    const pct = real.length ? real.reduce((a, r) => a + Math.min(1, r.have / r.need), 0) / real.length : 0;
    return { n, name, reqs, done: real.every((r) => r.have >= r.need), pct: Math.round(pct * 100) };
  };
  const levels = [
    lv(1, "Foundations", [
      { label: "Practice 3 chant phrases with the tutor", dept: "Cantus", href: C, have: cPhrases.size, need: 3 },
      { label: "Sing 3 phrases in tune (pitch matching)", dept: "Cantus", href: C, have: cSung, need: 3 },
      { label: "Master a first segment, hands separately", dept: "Etude", href: E, have: eMastered, need: 1 },
      { label: "Master 4 segments with practice loops", dept: "Etude", href: E, have: eMastered, need: 4 },
    ]),
    lv(2, "Ensemble", [
      { label: "Score 70%+ on 3 phrases of your part", dept: "Polyphony", href: P, have: pPassedPhrases.size, need: 3 },
      { label: "Sing back in 2 different voice parts", dept: "Polyphony", href: P, have: pParts.size, need: 2 },
      { label: "Intervals and simple harmony", dept: "Chorale", href: "/#departments", have: 0, need: 1, soon: true },
      { label: "Practice 3 different chants in the modes", dept: "Cantus", href: C, have: cChants.size, need: 3 },
    ]),
    lv(3, "Mastery", [
      { label: "Sing every phrase of a complete chant in tune", dept: "Cantus", href: C, have: cChantComplete, need: 1 },
      { label: "Score 70%+ on every phrase of a choral work", dept: "Polyphony", href: P, have: pWorkComplete, need: 1 },
      { label: "Master every segment of a recital piece", dept: "Etude", href: E, have: ePiecesComplete, need: 1 },
    ]),
  ];

  const depts = {
    cantus: {
      name: "Cantus", title: "Department of Chant", href: C, events: c.length,
      stats: [
        { k: "Chants studied", v: cChants.size },
        { k: "Phrases practiced", v: cPhrases.size },
        { k: "Phrases sung in tune", v: cSung },
      ],
    },
    polyphony: {
      name: "Polyphony", title: "Department of Choral Singing", href: P, events: p.length,
      stats: [
        { k: "Pieces sung", v: new Set(p.map((e) => e.piece)).size },
        { k: "Phrases passed (70%+)", v: pPassedPhrases.size },
        { k: "Best sing-back", v: pBest == null ? "—" : `${Math.round(pBest * 100)}%` },
        { k: "Average sing-back", v: pAvg == null ? "—" : `${Math.round(pAvg * 100)}%` },
      ],
    },
    etude: {
      name: "Etude", title: "Department of Instruments", href: E, events: et.length,
      stats: [
        { k: "Pieces started", v: eByPiece.size },
        { k: "Segments mastered", v: eMastered },
        { k: "Pieces complete", v: ePiecesComplete },
      ],
    },
  };

  const recent = events.slice(0, 15).map((e) => ({
    site: e.site, kind: e.kind, piece: title(e.site, e.piece), segment: e.segment, score: e.score, mastered: e.mastered,
    part: (e.meta?.part as string | undefined) ?? null, at: e.created_at,
  }));

  const badges: Badge[] = [
    { id: "first-note", name: "First Note", desc: "Logged your first practice", earned: events.length > 0 },
    { id: "cantor", name: "Cantor", desc: "Sang a chant phrase in tune", earned: cSung > 0 },
    { id: "chorister", name: "Chorister", desc: "Scored 70%+ on a choir phrase", earned: pPassedPhrases.size > 0 },
    { id: "clean-hands", name: "Clean Hands", desc: "Mastered an Etude segment", earned: eMastered > 0 },
    { id: "three-faculties", name: "Three Faculties", desc: "Practiced in all three departments", earned: c.length > 0 && p.length > 0 && et.length > 0 },
    { id: "streak-3", name: "Triduum", desc: "3-day practice streak", earned: best >= 3 },
    { id: "streak-7", name: "Octave", desc: "7-day practice streak", earned: best >= 7 },
    ...levels.map((l) => ({ id: `level-${l.n}`, name: `Level ${["I", "II", "III"][l.n - 1]}`, desc: `Completed ${l.name}`, earned: l.done })),
  ];
  const earned = badges.filter((b) => b.earned).map((b) => b.id);
  if (earned.length) {
    await q(`insert into badges (user_id, badge) select $1, unnest($2::text[]) on conflict do nothing`, [userId, earned]);
  }

  return { totalEvents: events.length, streak, bestStreak: best, practiceDays: days.size, last7, depts, levels, recent, badges };
}
