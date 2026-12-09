import { NextResponse } from "next/server";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  let body: { email?: string; interest?: string; website?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  // Honeypot: bots fill this; pretend success.
  if (body.website) return NextResponse.json({ ok: true });

  const email = String(body.email ?? "").trim().slice(0, 200);
  const interest = ["Member", "Choir & Group"].includes(String(body.interest)) ? String(body.interest) : "Member";
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  // Always log the entry (visible in Vercel runtime logs).
  console.log(JSON.stringify({ event: "waitlist", email, interest, at: new Date().toISOString() }));

  const key = process.env.RESEND_API_KEY;
  const to = process.env.WAITLIST_TO;
  if (key && to) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({
          from: "Schola Saga <noreply@sagadog.com>",
          to: [to],
          reply_to: email,
          subject: `Schola Saga waitlist: ${interest}`,
          text: `New waitlist signup\n\nEmail: ${email}\nInterest: ${interest}\nTime: ${new Date().toISOString()}\n`,
        }),
      });
      if (!res.ok) console.error("resend failed", res.status, await res.text());
    } catch (e) {
      console.error("resend error", e);
    }
  }
  return NextResponse.json({ ok: true });
}
