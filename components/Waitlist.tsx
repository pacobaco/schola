"use client";
import { useState } from "react";

export function Waitlist() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("sending");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          interest: data.get("interest"),
          website: data.get("website"),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Something went wrong.");
      setState("done");
      setMsg("You are on the list. We will write when memberships open.");
      form.reset();
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form className="waitlist" onSubmit={onSubmit}>
      <h3>Join the waitlist</h3>
      <p>Be the first to know when Member and Choir plans open.</p>
      <div className="wl-row">
        <label className="sr" htmlFor="wl-email">Email address</label>
        <input id="wl-email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
        <label className="sr" htmlFor="wl-interest">Plan of interest</label>
        <select id="wl-interest" name="interest" defaultValue="Member">
          <option>Member</option>
          <option>Choir &amp; Group</option>
        </select>
        <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Notify me"}</button>
      </div>
      {msg && <p role="status" className={state === "error" ? "wl-msg err" : "wl-msg"}>{msg}</p>}
    </form>
  );
}
