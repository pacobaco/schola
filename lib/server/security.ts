import { createHash, randomBytes } from "node:crypto";

export const SCHOLA_ORIGIN = "https://schola.sagadoglabs.com";
const isProd = process.env.NODE_ENV === "production";

// Exact origins allowed to call the API with credentials.
const ALLOWED = new Set([
  "https://schola.sagadoglabs.com",
  "https://cantus.sagadoglabs.com",
  "https://polyphony.sagadoglabs.com",
  "https://etude.sagadoglabs.com",
  "https://reel.sagadoglabs.com",
  "https://chorale.sagadoglabs.com",
  "https://sagadoglabs.com",
  "https://www.sagadoglabs.com",
  ...(process.env.SCHOLA_EXTRA_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
]);

export function isAllowedOrigin(origin: string | null): origin is string {
  if (!origin) return false;
  if (ALLOWED.has(origin)) return true;
  if (!isProd && /^http:\/\/localhost(:\d+)?$/.test(origin)) return true;
  return false;
}

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  if (!isAllowedOrigin(origin)) return { Vary: "Origin" };
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
}

/**
 * CSRF guard for state-changing requests: the browser-set Origin header must be
 * one of ours. (Form posts and fetches from all modern browsers carry Origin.)
 */
export function checkOrigin(req: Request, opts: { sameOriginOnly?: boolean } = {}): boolean {
  const origin = req.headers.get("origin");
  const self = new URL(req.url).origin;
  if (opts.sameOriginOnly) {
    return origin === self || origin === SCHOLA_ORIGIN || (!isProd && !!origin && /^http:\/\/localhost(:\d+)?$/.test(origin));
  }
  return origin === self || isAllowedOrigin(origin);
}

/** A safe place to send the user back to after sign-in. */
export function safeReturnTo(raw: unknown): string {
  const s = typeof raw === "string" ? raw.trim().slice(0, 1000) : "";
  if (!s) return "/dashboard";
  if (s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\")) return s;
  try {
    const u = new URL(s);
    const okHost = u.hostname === "sagadoglabs.com" || u.hostname.endsWith(".sagadoglabs.com");
    if (u.protocol === "https:" && okHost && !u.username && !u.password) return u.toString();
    if (!isProd && u.protocol === "http:" && u.hostname === "localhost") return u.toString();
  } catch {}
  return "/dashboard";
}

export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function appOrigin(req: Request): string {
  if (isProd) return process.env.SCHOLA_PUBLIC_URL || SCHOLA_ORIGIN;
  return new URL(req.url).origin;
}
