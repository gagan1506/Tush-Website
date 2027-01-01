import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — Tushara Merch",
  description: "Terms covering orders, print-on-demand fulfillment, shipping, and returns for Tushara Merch.",
};

export default function MerchTermsPage() {
  return (
    <main id="main-content" className="container-editorial py-24 md:py-32">
      <div className="max-w-3xl">
        <p className="eyebrow mb-4">Legal / Merch Store</p>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Terms of Service</h1>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          Last updated: January 2027
        </p>

        <div className="mt-12 space-y-10 text-sm leading-7 text-muted">
          <section>
            <h2 className="font-display text-xl text-fg">1. Orders & Pricing</h2>
            <p className="mt-3">
              All prices are listed in INR. An order is confirmed once payment is verified via
              PhonePe. We reserve the right to cancel and refund an order in the event of a pricing
              error or stock issue with our fulfillment partner.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">2. Print-on-Demand & Shipping</h2>
            <p className="mt-3">
              Merch items are printed to order. Once your payment is confirmed, orders are
              typically delivered within 5 to 8 business days across India. Delivery timelines may
              vary slightly due to courier delays or remote locations. Double-check your shipping
              address and phone number at checkout; we cannot be held responsible for delays or
              lost packages caused by incorrect delivery details.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">3. Returns & Refunds</h2>
            <p className="mt-3">
              Because every item is custom-printed to order, all sales are final. We do not accept
              returns, exchanges, or refunds for change of mind or incorrect sizing. Please
              double-check the size chart before completing your purchase.
            </p>
            <p className="mt-3">
              In the rare event that your item arrives damaged, defective, or incorrect, contact us
              within 48 hours of delivery with clear photos or an unboxing video, and we will
              arrange a replacement at no extra cost.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">4. Cancellations</h2>
            <p className="mt-3">
              All orders are final once placed and cannot be cancelled or modified after they enter
              production. If you spot a mistake right after ordering, email us immediately and we
              will try to catch it before printing starts.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">5. Governing Law</h2>
            <p className="mt-3">
              These terms are governed by the laws of India, and any disputes shall be subject to
              the exclusive jurisdiction of the courts in Hyderabad, Telangana.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">6. Support</h2>
            <p className="mt-3">
              For any order issues, reach out with your order ID at{" "}
              <a
                href="mailto:support@tushara.in"
                className="text-fg underline underline-offset-4 hover:text-muted"
              >
                support@tushara.in
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-16 border-t border-line pt-8">
          <Link
            href="/shop"
            className="font-mono text-[11px] uppercase tracking-[0.24em] text-fg transition-colors hover:text-muted"
          >
            &larr; Back to Store
          </Link>
        </div>
      </div>
    </main>
  );
}