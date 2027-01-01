import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Edge-safe Auth.js configuration (no Prisma imports) shared by the
 * middleware and the full Node config in src/auth.ts.
 *
 * Google OAuth callback: https://[YOUR_MERCH_SUBDOMAIN]/api/auth/callback/google
 */

const secure = process.env.NODE_ENV === "production";

export const authConfig = {
  providers: [
    Google({
      // AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET are read from the environment.
      authorization: { params: { prompt: "select_account" } },
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  trustHost: true,
  cookies: {
    // Session cookie: HttpOnly + Secure + SameSite=Strict.
    // The short-lived OAuth handshake cookies (state, PKCE, nonce, callback-url)
    // intentionally keep Auth.js' default SameSite=Lax: Google's redirect back
    // to /api/auth/callback/google is a cross-site navigation, and Strict
    // cookies would be withheld, breaking the OAuth state check.
    sessionToken: {
      name: secure ? "__Secure-authjs.session-token" : "authjs.session-token",
      options: { httpOnly: true, sameSite: "strict", path: "/", secure },
    },
    csrfToken: {
      name: secure ? "__Host-authjs.csrf-token" : "authjs.csrf-token",
      options: { httpOnly: true, sameSite: "strict", path: "/", secure },
    },
  },
  callbacks: {
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.uid as string | undefined) ?? token.sub ?? "";
        session.user.role = token.role === "ADMIN" ? "ADMIN" : "CUSTOMER";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
