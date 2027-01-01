import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { MERCH_DOMAIN, PRIMARY_DOMAIN } from "@/lib/site";

/**
 * CSRF protection: signed double-submit token.
 *
 *  - GET /api/csrf mints `<random>.<hmac(random)>`, stores it in an
 *    HttpOnly + Secure + SameSite=Strict cookie and returns the same value in
 *    the JSON body.
 *  - State-changing requests must echo it in the `x-csrf-token` header (or the
 *    `csrfToken` argument of a Server Action).
 *  - Verification requires: header === cookie (constant-time), valid HMAC,
 *    and an Origin header that matches one of our own hosts.
 *
 * A cross-site attacker can neither read the cookie nor the /api/csrf body
 * (no CORS), so they cannot forge the header.
 */

const isProd = process.env.NODE_ENV === "production";
// Secure / __Host- cookies require HTTPS; follow the configured public protocol.
const isHttps = process.env.NEXT_PUBLIC_PROTOCOL !== "http";
export const CSRF_COOKIE = isHttps ? "__Host-tushara.csrf" : "tushara.csrf";
export const CSRF_HEADER = "x-csrf-token";

function secret(): string {
  const s = process.env.CSRF_SECRET;
  if (!s || s.length < 32) {
    if (isProd) throw new Error("CSRF_SECRET must be set (>= 32 chars)");
    return "dev-only-insecure-csrf-secret-change-me-please";
  }
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function mintCsrfToken(): string {
  const nonce = randomBytes(32).toString("base64url");
  return `${nonce}.${sign(nonce)}`;
}

export const csrfCookieOptions = {
  httpOnly: true,
  secure: isHttps,
  sameSite: "strict" as const,
  path: "/",
  maxAge: 60 * 60 * 2,
};

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function hasValidSignature(token: string) {
  const [nonce, mac] = token.split(".");
  if (!nonce || !mac) return false;
  return safeEqual(mac, sign(nonce));
}

const allowedOrigins = () =>
  new Set(
    [PRIMARY_DOMAIN, MERCH_DOMAIN].map((d) => `${isHttps ? "https" : "http"}://${d}`),
  );

export function isAllowedOrigin(origin: string | null): boolean {
  // Browsers always send Origin on cross-origin POST/fetch; a missing Origin
  // on a state-changing request is treated as hostile.
  if (!origin) return false;
  return allowedOrigins().has(origin);
}

/** Verifies a token supplied by the client against the cookie jar. */
export async function verifyCsrf(token: string | null | undefined, origin: string | null): Promise<boolean> {
  if (!token || !isAllowedOrigin(origin)) return false;
  const jar = await cookies();
  const cookieToken = jar.get(CSRF_COOKIE)?.value;
  if (!cookieToken) return false;
  return safeEqual(token, cookieToken) && hasValidSignature(token);
}
