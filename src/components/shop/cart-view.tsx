"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X, ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { useCart } from "@/components/shop/cart-provider";
import { formatPaise } from "@/lib/utils";

const FREE_SHIPPING = 199_900;
const FLAT_SHIPPING = 9_900;

export function CartView() {
  const { lines, ready, subtotalPaise, setQuantity, remove } = useCart();

  if (!ready) return <p className="mt-12 font-mono text-xs uppercase tracking-[0.2em] text-muted">Loading cart</p>;

  if (lines.length === 0) {
    return (
      <div className="mt-12 border border-line p-10">
        <p className="display text-3xl">Your cart is empty.</p>
        <ButtonLink href="/" variant="outline" className="mt-8">
          Browse merch
        </ButtonLink>
      </div>
    );
  }

  const shipping = subtotalPaise >= FREE_SHIPPING ? 0 : FLAT_SHIPPING;

  return (
    <div className="mt-12 grid gap-12 lg:grid-cols-12">
      <ul className="border-t border-line lg:col-span-8">
        {lines.map((l) => (
          <li key={l.variantId} className="grid grid-cols-[88px_1fr_auto] items-center gap-5 border-b border-line py-5">
            <Link href={`/products/${l.slug}`} className="relative block aspect-[4/5] w-[88px] bg-surface">
              {l.image && <Image src={l.image} alt={l.name} fill sizes="88px" className="object-cover" />}
            </Link>
            <div>
              <p className="font-display text-2xl">{l.name}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Size {l.size}</p>
              <div className="mt-3 inline-flex border border-line">
                <button type="button" aria-label={`Decrease quantity of ${l.name}`} onClick={() => setQuantity(l.variantId, l.quantity - 1)} className="flex h-9 w-9 items-center justify-center hover:bg-surface">
                  <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <span className="flex h-9 w-10 items-center justify-center border-x border-line font-mono text-xs" aria-live="polite">
                  {l.quantity}
                </span>
                <button type="button" aria-label={`Increase quantity of ${l.name}`} onClick={() => setQuantity(l.variantId, l.quantity + 1)} className="flex h-9 w-9 items-center justify-center hover:bg-surface">
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
            <div className="flex flex-col items-end gap-3">
              <p className="font-mono text-sm">{formatPaise(l.pricePaise * l.quantity)}</p>
              <button type="button" onClick={() => remove(l.variantId)} aria-label={`Remove ${l.name} from cart`} className="flex h-8 w-8 items-center justify-center border border-line text-muted hover:border-fg hover:text-fg">
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <aside className="lg:col-span-4">
        <dl className="border border-line font-mono text-xs uppercase tracking-[0.16em]">
          <div className="flex justify-between border-b border-line p-4">
            <dt className="text-muted">Subtotal</dt>
            <dd>{formatPaise(subtotalPaise)}</dd>
          </div>
          <div className="flex justify-between border-b border-line p-4">
            <dt className="text-muted">Shipping</dt>
            <dd>{shipping === 0 ? "Free" : formatPaise(shipping)}</dd>
          </div>
          <div className="flex justify-between p-4 text-sm">
            <dt>Total</dt>
            <dd>{formatPaise(subtotalPaise + shipping)}</dd>
          </div>
        </dl>
        <ButtonLink href="/checkout" size="lg" className="mt-4 w-full">
          Checkout <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </ButtonLink>
        <p className="mt-4 text-xs leading-5 text-muted">Final prices are confirmed at checkout. Pay securely with PhonePe: UPI, QR, cards or net banking.</p>
      </aside>
    </div>
  );
}
