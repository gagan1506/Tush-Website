import { CartView } from "@/components/shop/cart-view";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({ title: "Cart", path: "/cart", site: "merch", noIndex: true });

export default function CartPage() {
  return (
    <section className="container-editorial pt-24">
      <p className="eyebrow">Your selection</p>
      <h1 className="display mt-6 text-7xl md:text-8xl">Cart</h1>
      <CartView />
    </section>
  );
}
