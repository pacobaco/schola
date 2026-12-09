import { NextResponse } from "next/server";
import { checkOrigin, safeReturnTo } from "@/lib/server/security";
import { COOKIE, destroySession, sessionCookie } from "@/lib/server/session";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const base = new URL(req.url);
  if (!checkOrigin(req, { sameOriginOnly: true })) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const jar = await cookies();
  await destroySession(jar.get(COOKIE)?.value);
  const form = await req.formData().catch(() => null);
  const res = NextResponse.redirect(new URL(safeReturnTo(form?.get("returnTo") ?? "/"), base), 303);
  res.cookies.set(sessionCookie("", req.headers.get("host"), 0));
  return res;
}
