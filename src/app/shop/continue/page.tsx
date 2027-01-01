import { ContinueRedirect } from "@/components/shop/continue-redirect";
import { buildMetadata } from "@/lib/seo";
import { safeRelativePath } from "@/lib/utils";

export const metadata = buildMetadata({ title: "Redirecting", path: "/continue", site: "merch", noIndex: true });

type Props = { searchParams: Promise<{ next?: string }> };

/**
 * Landing page after cross-site redirects (Google OAuth, PhonePe).
 *
 * Browsers withhold SameSite=Strict cookies on navigations that started on
 * another site, so the session cookie is missing on this first request. A
 * client-side navigation from here is same-site, and the cookie is sent.
 */
export default async function ContinuePage({ searchParams }: Props) {
  const { next } = await searchParams;
  const target = safeRelativePath(next, "/orders");
  return (
    <section className="container-editorial grid min-h-[60vh] place-items-center">
      <div className="text-center">
        <p className="eyebrow">One moment</p>
        <p className="display mt-4 text-4xl">Taking you there.</p>
        <ContinueRedirect to={target} />
      </div>
    </section>
  );
}
