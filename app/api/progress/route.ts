import { NextResponse } from "next/server";
import { q } from "@/lib/server/db";
import { checkOrigin, corsHeaders } from "@/lib/server/security";
import { currentUser } from "@/lib/server/session";
import { SITES, summarize } from "@/lib/server/progress";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KINDS = new Set(["practice", "sing", "singback", "mastered", "listen"]);
const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}

export async function GET(req: Request) {
  const headers = { ...corsHeaders(req), "Cache-Control": "private, no-store" };
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401, headers });
  return NextResponse.json(await summarize(user.id), { headers });
}

export async function POST(req: Request) {
  const headers = corsHeaders(req);
  if (!checkOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403, headers });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) {
    return NextResponse.json({ error: "Bad request." }, { status: 415, headers });
  }
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401, headers });

  let body: { site?: string; events?: unknown[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400, headers });
  }
  const site = String(body.site ?? "");
  if (!SITES.includes(site as (typeof SITES)[number])) return NextResponse.json({ error: "Unknown site." }, { status: 400, headers });
  const events = Array.isArray(body.events) ? body.events.slice(0, 500) : [];

  let saved = 0;
  for (const raw of events) {
    if (!raw || typeof raw !== "object") continue;
    const e = raw as Record<string, unknown>;
    const kind = str(e.kind, 20);
    const piece = str(e.piece, 120);
    if (!kind || !KINDS.has(kind) || !piece) continue;
    const score = typeof e.score === "number" && isFinite(e.score) ? Math.max(0, Math.min(1, e.score)) : null;
    const segment = e.segment == null ? null : String(e.segment).slice(0, 40);
    let meta: string | null = null;
    if (e.meta && typeof e.meta === "object") {
      const m = JSON.stringify(e.meta);
      if (m.length <= 2000) meta = m;
    }
    let at: string | null = null;
    if (typeof e.at === "string" || typeof e.at === "number") {
      const d = new Date(e.at);
      if (!isNaN(+d) && +d <= Date.now() + 60_000 && +d > Date.now() - 3 * 365 * 86400_000) at = d.toISOString();
    }
    const rows = await q(
      `insert into progress_events (user_id, site, kind, piece, piece_title, segment, score, mastered, meta, client_id, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10, coalesce($11::timestamptz, now()))
       on conflict (user_id, client_id) where client_id is not null do nothing returning id`,
      [user.id, site, kind, piece, str(e.pieceTitle, 200), segment, score, e.mastered === true, meta, str(e.clientId, 200), at],
    );
    saved += rows.length;
  }
  await q(`update users set last_seen_at = now() where id = $1`, [user.id]);
  return NextResponse.json({ ok: true, saved }, { headers });
}
