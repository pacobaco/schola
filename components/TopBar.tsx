import Link from "next/link";
import { Crest } from "./Crest";

export function TopBar({ email }: { email?: string | null }) {
  return (
    <header className="bar">
      <Link href="/" className="brand" aria-label="Schola Saga home">
        <Crest size={40} />
        <span>Schola Saga</span>
      </Link>
      <nav aria-label="Primary">
        <Link href="/#departments">Departments</Link>
        <Link href="/#curriculum">Curriculum</Link>
        {email ? (
          <>
            <Link href="/dashboard">My progress</Link>
            <form action="/api/auth/signout" method="post" className="inline-form">
              <input type="hidden" name="returnTo" value="/" />
              <button type="submit" className="nav-btn">Sign out</button>
            </form>
          </>
        ) : (
          <Link href="/signin">Sign in</Link>
        )}
      </nav>
    </header>
  );
}
