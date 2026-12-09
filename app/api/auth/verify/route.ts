import { NextResponse } from "next/server";
import { q } from "@/lib/server/db";
import { checkOrigin, hash, safeReturnTo } from "@/lib/server/security";
import { createSession, sessionCookie } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const base = new URL(req.url);
  if (!checkOrigin(req, { sameOriginOnly: true })) return NextResponse.redirect(new URL("/signin?e=origin", base), 303);
  const form = await req.formData().catch(() => null);
  const token = String(form?.get("token") ?? "");
  if (!token || token.length > 200) return NextResponse.redirect(new URL("/signin?e=invalid", base), 303);

  const rows = await q<{ email: string; return_to: string | null }>(
    `update login_tokens set used_at = now()
     where token_hash = $1 and used_at is null and expires_at > now()
     returning email, return_to`,
    [hash(token)],
  );
  const row = rows[0];
  if (!row) return NextResponse.redirect(new URL("/signin?e=expired", base), 303);

  const [user] = await q<{ id: string }>(
    `insert into users (email, last_seen_at) values ($1, now())
     on conflict (email) do update set last_seen_at = now() returning id`,
    [row.email],
  );
  const session = await createSession(user.id, req.headers.get("user-agent"));
  const dest = safeReturnTo(row.return_to);
  const res = NextResponse.redirect(new URL(dest, base), 303);
  res.cookies.set(sessionCookie(session, req.headers.get("host")));
  return res;
}
