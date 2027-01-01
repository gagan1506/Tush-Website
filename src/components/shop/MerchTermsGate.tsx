"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "tushara_terms_accepted_v1";

export function MerchTermsGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) === "true";
    setAccepted(saved);
    setReady(true);
  }, []);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollHeight > el.clientHeight + 4;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    setShowScrollBtn(hasOverflow && !atBottom);
  };

  useEffect(() => {
    if (!ready || accepted) return;
    const frame = requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
      updateScrollState();
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, accepted]);

  const scrollDown = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ top: Math.max(160, el.clientHeight * 0.75), behavior: "smooth" });
  };

  const handleAccept = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setAccepted(true);
  };

  if (!ready) return null;

  return (
    <>
      <div className={accepted ? "" : "pointer-events-none select-none blur-sm"}>
        {children}
      </div>

      {!accepted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col border border-line bg-bg text-fg shadow-2xl">
            <div className="shrink-0 border-b border-line px-6 py-5">
              <p className="eyebrow mb-1">Tushara Merch Store</p>
              <h2 className="font-display text-2xl tracking-tight">
                Terms of Service &amp; Privacy Policy
              </h2>
            </div>

            <div className="relative h-[55vh] min-h-[260px] overflow-hidden">
              <div
                ref={scrollRef}
                onScroll={updateScrollState}
                className="h-full overflow-y-scroll px-6 py-6 pr-14 text-sm leading-7 text-muted [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin]"
              >
                <h3 className="font-display text-lg text-fg">Terms of Service</h3>
                <p className="mt-2">
                  All prices are listed in INR. An order is confirmed once payment is verified via
                  PhonePe. We reserve the right to cancel and refund an order in the event of a
                  pricing error or stock issue with our fulfillment partner.
                </p>
                <p className="mt-4">
                  <strong className="text-fg">Print-on-Demand &amp; Shipping:</strong> Merch items
                  are printed to order. Once payment is confirmed, orders are typically delivered
                  within 5 to 8 business days across India.
                </p>
                <p className="mt-4">
                  <strong className="text-fg">Returns, Refunds &amp; Cancellations:</strong> All
                  sales are final. We do not accept returns, exchanges, or refunds for change of
                  mind, incorrect sizing, or cancellations once in production. Damaged, defective,
                  or incorrect items must be reported within 48 hours of delivery with clear photos
                  or an unboxing video to{" "}
                  <a href="mailto:support@tushara.in" className="text-fg underline">
                    support@tushara.in
                  </a>
                  .
                </p>
                <p className="mt-4">
                  <strong className="text-fg">Governing Law:</strong> Governed by the laws of
                  India, subject to the exclusive jurisdiction of the courts in Hyderabad,
                  Telangana.
                </p>

                <hr className="my-6 border-line" />

                <h3 className="font-display text-lg text-fg">Privacy Policy</h3>
                <p className="mt-2">
                  We collect your name, email address, phone number, shipping address, and order
                  items strictly to fulfill and deliver your purchase. Payments are processed
                  securely via PhonePe; we never store your card details, UPI PIN, or bank
                  credentials.
                </p>
                <p className="mt-4">
                  Only your name, phone number, and shipping address are shared with our
                  print-on-demand and courier partners to deliver your order. We do not sell, rent,
                  or trade your personal data.
                </p>
              </div>

              {showScrollBtn && (
                <button
                  type="button"
                  onClick={scrollDown}
                  aria-label="Scroll down"
                  className="absolute bottom-4 right-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/90 text-white shadow-md transition-colors hover:bg-white hover:text-black"
                >
                  ↓
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line px-6 py-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Please read &amp; accept to continue
              </p>
              <button
                type="button"
                onClick={handleAccept}
                className="whitespace-nowrap border border-white bg-white px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-black transition-opacity hover:opacity-85"
              >
                I Accept &amp; Enter Store
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}