import NextAuth from "next-auth";
import { NextResponse, type NextFetchEvent, type NextMiddleware, type NextRequest } from "next/server";
import { authConfig } from "@/auth.config";

/**
 * One Next.js deployment serves two hosts:
 *
 *   [YOUR_PRIMARY_DOMAIN]   -> src/app/(site)/*        band website
 *   [YOUR_MERCH_SUBDOMAIN]  -> src/app/shop/*          merch store (rewritten)
 *
 * Responsibilities:
 *   1. Host based rewrite of merch requests into the /shop route tree.
 *   2. Redirect store paths requested on the primary host to the subdomain.
 *   3. Coarse auth gates for /admin, /checkout and /orders (pages re-check
 *      server-side; this is defence in depth, not the only guard).
 *   4. Per-request nonce Content-Security-Policy.
 */

const { auth } = NextAuth(authConfig);

const MERCH_HOST = (process.env.MERCH_DOMAIN || process.env.NEXT_PUBLIC_MERCH_DOMAIN || "").toLowerCase();
const isProd = process.env.NODE_ENV === "production";
const protocol = process.env.NEXT_PUBLIC_PROTOCOL === "http" ? "http" : "https";

// Paths that never get rewritten into /shop.
const PASSTHROUGH = /^\/(api|_next|media|favicon\.ico|icon|apple-icon|sitemap\.xml|robots\.txt)(\/|$)/;
// Store paths that belong on the merch subdomain.
const STORE_PATHS = /^\/(shop|admin|login|orders|cart|checkout|products|continue)(\/|$)/;
const LOGIN_REQUIRED = /^\/(admin|checkout|orders)(\/|$)/;

function buildCsp(nonce: string) {
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isProd ? "" : " 'unsafe-eval'"}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: https://lh3.googleusercontent.com`,
    `media-src 'self'`,
    `font-src 'self'`,
    `connect-src 'self'${isProd ? "" : " ws:"}`,
    `frame-src https://open.spotify.com https://bandcamp.com https://www.youtube-nocookie.com`,
    `frame-ancestors 'none'`,
    `form-action 'self' https://accounts.google.com`,
    `base-uri 'self'`,
    `object-src 'none'`,
    ...(isProd && protocol === "https" ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

function withSecurity(res: NextResponse, csp: string) {
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

type Session = { user?: { role?: string } } | null;

/**
 * Auth.js' `auth(handler)` wrapper passes the handler a copy of the request
 * whose origin is replaced with AUTH_URL. Next.js treats a rewrite to a
 * different origin as an EXTERNAL proxy (which would loop back through the
 * public hostname), so routing uses the ORIGINAL request for rewrites and the
 * public Host header for redirects; only the session is taken from Auth.js.
 */
export default function middleware(request: NextRequest, event: NextFetchEvent) {
  const withAuth = auth((authed) => route(request, (authed as unknown as { auth: Session }).auth));
  return (withAuth as unknown as NextMiddleware)(request, event);
}

function route(req: NextRequest, session: Session) {
  const url = req.nextUrl;
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const isMerch = MERCH_HOST !== "" && host === MERCH_HOST;
  const path = url.pathname;
  const publicUrl = (pathname: string, search = "") => new URL(`${pathname}${search}`, `${protocol}://${host}`);

  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce);
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  requestHeaders.set("x-site", isMerch ? "merch" : "primary");

  if (PASSTHROUGH.test(path)) {
    return withSecurity(NextResponse.next({ request: { headers: requestHeaders } }), csp);
  }

  // ---- Primary host: send store traffic to the merch subdomain -------------
  if (!isMerch) {
    if (STORE_PATHS.test(path) && MERCH_HOST) {
      const target = new URL(`${protocol}://${MERCH_HOST}`);
      target.pathname = path.replace(/^\/shop(?=\/|$)/, "") || "/";
      target.search = url.search;
      return NextResponse.redirect(target, 308);
    }
    return withSecurity(NextResponse.next({ request: { headers: requestHeaders } }), csp);
  }

  // ---- Merch host ------------------------------------------------------------
  // Canonicalise: /shop/x on the subdomain -> /x
  if (path === "/shop" || path.startsWith("/shop/")) {
    return NextResponse.redirect(publicUrl(path.slice(5) || "/", url.search), 308);
  }

  const user = session?.user;
  if (LOGIN_REQUIRED.test(path) && !user) {
    return NextResponse.redirect(publicUrl("/login", `?next=${encodeURIComponent(path + url.search)}`));
  }
  if (path.startsWith("/admin") && user?.role !== "ADMIN") {
    return NextResponse.redirect(publicUrl("/login", "?error=AccessDenied"));
  }

  const rewritten = url.clone();
  rewritten.pathname = `/shop${path === "/" ? "" : path}`;
  return withSecurity(NextResponse.rewrite(rewritten, { request: { headers: requestHeaders } }), csp);
}

export const config = {
  // Prefetch requests must also pass through so merch-host rewrites apply.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
