import { requireAdmin } from "@/lib/auth/guards";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({ title: "Admin", path: "/admin", site: "merch", noIndex: true });

/**
 * Server-side admin guard. Middleware already redirects non-admins, but this
 * re-validates against ADMIN_EMAILS / the DB role on every render, so access
 * can never depend on the middleware alone.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}
