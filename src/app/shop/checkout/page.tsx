import { CheckoutForm } from "@/components/shop/checkout-form";
import { requireUser } from "@/lib/auth/guards";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({ title: "Checkout", path: "/checkout", site: "merch", noIndex: true });

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  return (
    <section className="container-editorial pt-24">
      <p className="eyebrow">Signed in as {user.email}</p>
      <h1 className="display mt-6 text-7xl md:text-8xl">Checkout</h1>
      <CheckoutForm defaultName={user.name} />
    </section>
  );
}
