import type { Metadata } from "next";
import { Crest } from "@/components/Crest";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = { title: "Confirm sign-in — Schola Saga", robots: { index: false } };
export const dynamic = "force-dynamic";

// The link in the email lands here. Signing in requires pressing the button (a POST),
// so mail scanners that pre-open links can't use up the one-time token.
export default async function Verify({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { token = "" } = await searchParams;
  return (
    <>
      <TopBar />
      <main className="auth-wrap">
        <section className="auth-card">
          <Crest size={72} />
          <p className="kicker">Student sign-in</p>
          <h1>Welcome to the School</h1>
          {token ? (
            <form action="/api/auth/verify" method="post" className="auth-form">
              <input type="hidden" name="token" value={token} />
              <button className="btn gold" type="submit" autoFocus>Continue to Schola Saga</button>
              <p className="auth-note">Press continue to finish signing in on this device.</p>
            </form>
          ) : (
            <p className="auth-err">This link is missing its sign-in code. <a href="/signin">Request a new link</a>.</p>
          )}
        </section>
      </main>
    </>
  );
}
