import { cookies } from "next/headers";
import { q } from "./db";
import { hash, newToken } from "./security";

export const COOKIE = "schola_session";
const DAYS = 60;

export type User = { id: string; email: string; name: string | null; created_at: string };

function cookieDomain(host: string | null): string | undefined {
  const h = (host ?? "").split(":")[0];
  if (h === "sagadoglabs.com" || h.endsWith(".sagadoglabs.com")) return ".sagadoglabs.com";
  return undefined; // host-only cookie (localhost, preview URLs)
}

export function sessionCookie(value: string, host: string | null, maxAge = DAYS * 86400) {
  const secure = process.env.NODE_ENV === "production";
  return {
    name: COOKIE,
    value,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    domain: cookieDomain(host),
    maxAge,
  };
}

export async function createSession(userId: string, userAgent: string | null): Promise<string> {
  const token = newToken();
  await q(
    `insert into sessions (id_hash, user_id, expires_at, user_agent) values ($1, $2, now() + ($3 || ' days')::interval, $4)`,
    [hash(token), userId, String(DAYS), (userAgent ?? "").slice(0, 300)],
  );
  return token;
}

export async function userFromToken(token: string | undefined | null): Promise<User | null> {
  if (!token || token.length > 200) return null;
  const rows = await q<User>(
    `select u.id, u.email, u.name, u.created_at from sessions s join users u on u.id = s.user_id
     where s.id_hash = $1 and s.expires_at > now()`,
    [hash(token)],
  );
  return rows[0] ?? null;
}

/** For server components and route handlers. */
export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  return userFromToken(jar.get(COOKIE)?.value);
}

export async function destroySession(token: string | undefined) {
  if (token) await q(`delete from sessions where id_hash = $1`, [hash(token)]);
}
