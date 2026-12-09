import type { Metadata } from "next";
import { Crest } from "@/components/Crest";
import { SignInForm } from "@/components/SignInForm";
import { TopBar } from "@/components/TopBar";
import { safeReturnTo } from "@/lib/server/security";
import { currentUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Sign in — Schola Saga", robots: { index: false } };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  expired: "That sign-in link has expired or was already used. Request a new one below.",
  invalid: "That sign-in link isn't valid. Request a new one below.",
  origin: "Your sign-in couldn't be verified. Please request a new link.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const returnTo = safeReturnTo(sp.returnTo);
  const user = await currentUser().catch(() => null);
  const back = returnTo.startsWith("http") ? new URL(returnTo).hostname.split(".")[0] : null;
  const deptName = back && back !== "schola" ? back[0].toUpperCase() + back.slice(1) : null;

  return (
    <>
      <TopBar email={user?.email} />
      <main className="auth-wrap">
        <section className="auth-card">
          <Crest size={72} />
          <p className="kicker">Student sign-in</p>
          <h1>Enter the School</h1>
          <p className="auth-lede">
            One account for every department: Cantus, Polyphony and Etude. Your progress, streak and standing follow you
            from site to site.
          </p>
          {sp.e && ERRORS[sp.e] && <p className="auth-err" role="alert">{ERRORS[sp.e]}</p>}
          {user ? (
            <div className="auth-sent">
              <p>You&apos;re signed in as <b>{user.email}</b>.</p>
              <p className="cta-row">
                <a className="btn gold" href={returnTo}>{deptName ? `Back to ${deptName}` : "Go to my progress"}</a>
              </p>
            </div>
          ) : (
            <SignInForm returnTo={returnTo} />
          )}
          {deptName && !user && <p className="auth-note">After signing in you&apos;ll return to {deptName}.</p>}
        </section>
      </main>
    </>
  );
}
