import { NextResponse, type NextRequest } from "next/server";
import { CSRF_COOKIE, csrfCookieOptions, mintCsrfToken } from "@/lib/security/csrf";
import { clientIp, LIMITS, rateLimit, rateLimitHeaders } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

/** Issues a fresh anti-forgery token (cookie + body). */
export async function GET(req: NextRequest) {
  const rl = rateLimit(`csrf:${clientIp(req.headers)}`, LIMITS.csrf.limit, LIMITS.csrf.windowMs);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429, headers: rateLimitHeaders(rl) });
  }

  const existing = req.cookies.get(CSRF_COOKIE)?.value;
  const token = existing && existing.includes(".") ? existing : mintCsrfToken();

  const res = NextResponse.json({ token }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(CSRF_COOKIE, token, csrfCookieOptions);
  return res;
}
