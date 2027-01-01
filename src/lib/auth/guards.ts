import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { isWhitelistedAdmin } from "@/lib/auth/admin-emails";

export type SessionUser = { id: string; email: string; name?: string | null; role: "ADMIN" | "CUSTOMER" };

/** Returns the signed-in user or redirects to /login (preserving `next`). */
export async function requireUser(next = "/"): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role,
  };
}

/**
 * Authoritative admin check. The JWT role claim is only a hint; access is
 * re-validated against the ADMIN_EMAILS whitelist OR the database role flag on
 * every request, so revoking an admin takes effect immediately.
 */
export async function isAdmin(user: { id: string; email: string } | null | undefined): Promise<boolean> {
  if (!user) return false;
  if (isWhitelistedAdmin(user.email)) return true;
  const row = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } });
  return row?.role === "ADMIN";
}

/** Page / layout guard. Unauthorised visitors are redirected to /login. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser("/admin");
  if (!(await isAdmin(user))) redirect("/login?error=AccessDenied");
  return { ...user, role: "ADMIN" };
}

/** Server Action / API guard: throws instead of redirecting. */
export async function assertAdmin(): Promise<SessionUser> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id || !user.email || !(await isAdmin({ id: user.id, email: user.email }))) {
    throw new Error("Forbidden");
  }
  return { id: user.id, email: user.email, name: user.name, role: "ADMIN" };
}
