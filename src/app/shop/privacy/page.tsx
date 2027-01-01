import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — Tushara Merch",
  description: "How Tushara collects, uses, and protects your information when you order merch.",
};

export default function MerchPrivacyPage() {
  return (
    <main id="main-content" className="container-editorial py-24 md:py-32">
      <div className="max-w-3xl">
        <p className="eyebrow mb-4">Legal / Merch Store</p>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Privacy Policy</h1>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          Last updated: January 2027
        </p>

        <div className="mt-12 space-y-10 text-sm leading-7 text-muted">
          <section>
            <h2 className="font-display text-xl text-fg">1. Information We Collect</h2>
            <p className="mt-3">
              When you place an order on the Tushara Merch Store, we collect the details needed to
              fulfill and deliver your purchase: your name, email address, phone number, shipping
              address, and order items.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">2. Payments</h2>
            <p className="mt-3">
              Payments are processed securely through PhonePe. We do not store your card details,
              UPI PIN, or bank account credentials on our servers. We only receive confirmation of
              your transaction status and reference ID.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">3. How We Use Your Data</h2>
            <p className="mt-3">
              Your information is used strictly to process orders, coordinate printing and
              shipping, send order updates, and respond to support requests. We do not sell, rent,
              or trade your personal data with third parties for marketing.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">4. Sharing With Fulfillment Partners</h2>
            <p className="mt-3">
              Because our merch is made to order, we share only your name, phone number, and
              shipping address with our print-on-demand and courier partners so they can deliver
              your package.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-fg">5. Your Rights & Contact</h2>
            <p className="mt-3">
              If you want to request a copy of your order data, correct a shipping detail, or ask
              for deletion, reach out to us at{" "}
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