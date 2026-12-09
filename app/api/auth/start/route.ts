import { NextResponse } from "next/server";
import { q } from "@/lib/server/db";
import { appOrigin, checkOrigin, hash, newToken, safeReturnTo } from "@/lib/server/security";

export const runtime = "nodejs";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  if (!checkOrigin(req, { sameOriginOnly: true })) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) {
    return NextResponse.json({ error: "Bad request." }, { status: 415 });
  }
  let body: { email?: string; returnTo?: string; website?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (body.website) return NextResponse.json({ ok: true }); // honeypot
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  const returnTo = safeReturnTo(body.returnTo);

  const [{ n }] = await q<{ n: number }>(
    `select count(*)::int as n from login_tokens where email = $1 and created_at > now() - interval '1 hour'`,
    [email],
  );
  if (n >= 5) return NextResponse.json({ error: "Too many sign-in emails. Try again in an hour." }, { status: 429 });

  const token = newToken();
  await q(
    `insert into login_tokens (token_hash, email, return_to, expires_at) values ($1, $2, $3, now() + interval '30 minutes')`,
    [hash(token), email, returnTo],
  );
  const link = `${appOrigin(req)}/auth/verify?token=${encodeURIComponent(token)}`;

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[dev] sign-in link for ${email}: ${link}`);
      return NextResponse.json({ ok: true, dev: true });
    }
    return NextResponse.json({ error: "Email is not configured." }, { status: 500 });
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: "Schola Saga <noreply@sagadog.com>",
      to: [email],
      subject: "Your Schola Saga sign-in link",
      text: `Sign in to Schola Saga, the Saga Dog Labs School of Music:\n\n${link}\n\nThis link works once and expires in 30 minutes. If you didn't ask for it, you can ignore this email.\n`,
      html: emailHtml(link),
    }),
  });
  if (!res.ok) {
    console.error("resend failed", res.status, (await res.text()).slice(0, 300));
    return NextResponse.json({ error: "Couldn't send the email. Please try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

function emailHtml(link: string) {
  const safe = link.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return `<!doctype html><html><body style="margin:0;background:#f4ead4;font-family:Georgia,serif;color:#2c1c12">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fbf5e6;border:1px solid #d7c4a0;border-top:4px solid #c9a24a">
<tr><td style="background:#2a0a10;padding:20px 28px;color:#f3dc9a;font-size:24px">Schola Saga</td></tr>
<tr><td style="padding:28px">
<p style="font-size:18px;margin:0 0 12px">Welcome back to the school.</p>
<p style="margin:0 0 24px;color:#5e4634;font-family:Arial,sans-serif;font-size:15px">Press the button to sign in. One sign-in covers Cantus, Polyphony and Etude.</p>
<p style="margin:0 0 24px"><a href="${safe}" style="display:inline-block;background:#c9a24a;color:#2a0a10;padding:12px 22px;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">Sign in to Schola Saga</a></p>
<p style="margin:0;color:#8a7360;font-family:Arial,sans-serif;font-size:12px">This link works once and expires in 30 minutes. If you didn't ask for it, ignore this email.</p>
</td></tr></table></td></tr></table></body></html>`;
}
