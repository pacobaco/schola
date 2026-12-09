import { Crest } from "@/components/Crest";
import { CardArt } from "@/components/CardArt";
import { Waitlist } from "@/components/Waitlist";
import { departments, planned, levels, steps, plans, type Dept } from "@/lib/data";

export const revalidate = 300;

async function isLive(url: string) {
  try {
    const res = await fetch(url, { method: "GET", redirect: "follow", next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) });
    return res.status === 200;
  } catch {
    return false;
  }
}

export default async function Home() {
  const live = await Promise.all(departments.map((d) => (d.url ? isLive(d.url) : Promise.resolve(false))));
  const status = new Map(departments.map((d, i) => [d.slug, live[i]]));

  return (
    <>
      <header className="bar">
        <a href="#top" className="brand" aria-label="Schola Saga home">
          <Crest size={40} />
          <span>Schola Saga</span>
        </a>
        <nav aria-label="Primary">
          <a href="#departments">Departments</a>
          <a href="#curriculum">Curriculum</a>
          <a href="#how">How it works</a>
          <a href="#membership">Membership</a>
          <a href="/dashboard" className="nav-cta">My progress</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-in">
            <Crest size={110} />
            <p className="kicker">The Saga Dog Labs School of Music</p>
            <h1>Schola Saga</h1>
            <p className="motto">Discite cantando — learn by singing</p>
            <p className="lede">
              A free, AI-tutored music school built on public-domain music. Learn to sing and play one phrase at a time,
              from Gregorian chant to the choral masterworks.
            </p>
            <div className="cta">
              <a className="btn gold" href="#departments">Enter the departments</a>
              <a className="btn ghost" href="#curriculum">See the curriculum</a>
            </div>
          </div>
        </section>

        <section id="departments" className="sec">
          <p className="kicker">Faculties</p>
          <h2>The Departments</h2>
          <p className="sub">Each department is its own tutor. Begin anywhere; your standing grows across all of them.</p>
          <div className="grid">
            {departments.map((d: Dept) => {
              const ok = status.get(d.slug);
              return (
                <article key={d.slug} className="card">
                  <a href={d.url} className="card-img" aria-label={`${d.name}, ${d.title}`}>
                    {d.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={d.image} alt={`${d.name} — ${d.title}`} width={1200} height={630} loading="lazy" />
                    ) : (
                      <CardArt kind={d.slug} />
                    )}
                    <span className={`badge ${ok ? "live" : "soon"}`}>{ok ? "Live" : "Opening soon"}</span>
                  </a>
                  <div className="card-body">
                    <p className="kicker">{d.title}</p>
                    <h3>{d.name}</h3>
                    <p>{d.blurb}</p>
                    <a className="link" href={d.url}>{ok ? `Open ${d.name} →` : `${d.name} opens soon →`}</a>
                  </div>
                </article>
              );
            })}
          </div>
          <h3 className="planned-h">Planned departments</h3>
          <div className="grid planned">
            {planned.map((d) => (
              <article key={d.slug} className="card dim">
                <div className="card-body">
                  <span className="badge coming static">Coming</span>
                  <p className="kicker">{d.title}</p>
                  <h3>{d.name}</h3>
                  <p>{d.blurb}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="curriculum" className="sec dark">
          <p className="kicker">Course of study</p>
          <h2>The Curriculum</h2>
          <p className="sub">Three levels, each drawing on several departments. Finish a level, earn its certificate.</p>
          <div className="levels">
            {levels.map((l) => (
              <article key={l.n} className="level">
                <div className="num">{["I", "II", "III"][l.n - 1]}</div>
                <h3>{l.name}</h3>
                <p className="lv-sum">{l.summary}</p>
                <ul>
                  {l.lessons.map((ls) => (
                    <li key={ls.label}>
                      <a href={ls.href}>{ls.label}</a>
                      <span>{ls.dept}</span>
                    </li>
                  ))}
                </ul>
                {l.capstone && <p className="capstone">★ {l.capstone}</p>}
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="sec">
          <p className="kicker">Method</p>
          <h2>How it works</h2>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.t}>
                <span className="step-n">{i + 1}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="membership" className="sec band">
          <p className="kicker">Enrolment</p>
          <h2>Membership</h2>
          <p className="sub">Learning stays free. Fuller plans are on the way, and there are no payments yet.</p>
          <div className="plans">
            {plans.map((p) => (
              <article key={p.name} className={`plan ${p.soon ? "" : "free"}`}>
                {p.soon && <span className="badge soon static">Coming soon</span>}
                <h3>{p.name}</h3>
                <p className="price">{p.price}</p>
                <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
          </div>
          <Waitlist />
        </section>
      </main>

      <footer className="foot">
        <Crest size={44} />
        <p>
          <a href="https://sagadoglabs.com">A Saga Dog Labs school</a>
        </p>
        <p className="small">Music from the public domain. © {new Date().getFullYear()} Saga Dog Labs.</p>
      </footer>
    </>
  );
}
