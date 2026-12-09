import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { currentUser } from "@/lib/server/session";
import { summarize } from "@/lib/server/progress";

export const metadata: Metadata = { title: "My progress — Schola Saga", robots: { index: false } };
export const dynamic = "force-dynamic";

const KIND: Record<string, string> = {
  practice: "Practiced", sing: "Sang in tune", singback: "Sing-back", mastered: "Mastered", listen: "Listened to",
};
const DEPT: Record<string, string> = { cantus: "Cantus", polyphony: "Polyphony", etude: "Etude", reel: "Reel", chorale: "Chorale" };
const ROMAN = ["I", "II", "III"];

function when(iso: string) {
  return new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/signin?returnTo=/dashboard");
  const s = await summarize(user.id);
  const maxDay = Math.max(1, ...s.last7.map((d) => d.n));
  const nextLevel = s.levels.find((l) => !l.done);

  return (
    <>
      <TopBar email={user.email} />
      <main className="dash">
        <section className="dash-head">
          <div>
            <p className="kicker">Student record</p>
            <h1>My progress</h1>
            <p className="dash-who">{user.email} · enrolled {new Date(user.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
          </div>
          <div className="streak" aria-label={`Current streak ${s.streak} days`}>
            <span className="streak-n">{s.streak}</span>
            <span className="streak-l">day streak</span>
            <span className="streak-s">best {s.bestStreak} · {s.practiceDays} practice day{s.practiceDays === 1 ? "" : "s"}</span>
          </div>
        </section>

        <section className="week" aria-label="Practice this week">
          {s.last7.map((d) => (
            <div key={d.day} className="week-day">
              <i style={{ height: `${Math.round((d.n / maxDay) * 100)}%` }} className={d.n ? "on" : ""} />
              <span>{new Date(d.day + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</span>
            </div>
          ))}
        </section>

        {s.totalEvents === 0 && (
          <section className="dash-empty">
            <h2>Your record is empty — for now</h2>
            <p>Practice in any department while signed in and it will appear here. Start with a chant phrase in Cantus.</p>
            <a className="btn gold" href="https://cantus.sagadoglabs.com">Open Cantus</a>
          </section>
        )}

        <h2 className="dash-h">Departments</h2>
        <section className="dept-grid">
          {Object.entries(s.depts).map(([k, d]) => (
            <article key={k} className="card dept">
              <div className="card-body">
                <p className="kicker">{d.title}</p>
                <h3>{d.name}</h3>
                <dl>
                  {d.stats.map((st) => (
                    <div key={st.k}><dt>{st.k}</dt><dd>{st.v}</dd></div>
                  ))}
                </dl>
                <a className="link" href={d.href}>{d.events ? "Continue" : "Begin"} in {d.name} →</a>
              </div>
            </article>
          ))}
        </section>

        <h2 className="dash-h">Curriculum</h2>
        {nextLevel && <p className="sub">Working toward Level {ROMAN[nextLevel.n - 1]}: {nextLevel.name}.</p>}
        <section className="levels">
          {s.levels.map((l) => (
            <article key={l.n} className={`level ${l.done ? "done" : ""}`}>
              <header>
                <span className="lvl-n">{ROMAN[l.n - 1]}</span>
                <h3>{l.name}</h3>
                <span className="lvl-pct">{l.done ? "Complete" : `${l.pct}%`}</span>
              </header>
              <div className="meter"><i style={{ width: `${l.pct}%` }} /></div>
              <ul>
                {l.reqs.map((r) => (
                  <li key={r.label} className={r.soon ? "soon" : r.have >= r.need ? "met" : ""}>
                    <span className="tick" aria-hidden>{r.soon ? "·" : r.have >= r.need ? "✓" : "○"}</span>
                    <a href={r.href}>{r.label}</a>
                    <span className="req-meta">{r.dept} · {r.soon ? "opening soon" : `${Math.min(r.have, r.need)}/${r.need}`}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <div className="dash-split">
          <section>
            <h2 className="dash-h">Recent activity</h2>
            {s.recent.length ? (
              <ol className="activity">
                {s.recent.map((r, i) => (
                  <li key={i}>
                    <span className={`dot ${r.site}`} aria-hidden />
                    <span>
                      <b>{DEPT[r.site]}</b> · {KIND[r.kind] ?? r.kind} {r.piece}
                      {r.segment != null && r.segment !== "all" ? `, ${r.site === "etude" ? "segment" : "phrase"} ${isNaN(+r.segment) ? r.segment : r.site === "etude" ? r.segment : +r.segment + 1}` : ""}
                      {r.part ? ` (${r.part})` : ""}
                      {r.score != null ? ` — ${Math.round(r.score * 100)}%` : ""}
                    </span>
                    <time>{when(r.at)}</time>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">Nothing yet.</p>
            )}
          </section>
          <section>
            <h2 className="dash-h">Badges</h2>
            <ul className="badges">
              {s.badges.map((b) => (
                <li key={b.id} className={b.earned ? "earned" : ""} title={b.desc}>
                  <span className="seal" aria-hidden>{b.earned ? "✦" : "○"}</span>
                  <span><b>{b.name}</b><small>{b.desc}</small></span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <p className="muted small">Days are counted in US Eastern time. Practice while signed in on any department site to add to your record.</p>
      </main>
    </>
  );
}
