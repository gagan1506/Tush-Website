"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/shop/cart-provider";

export function CartButton() {
  const { count, ready } = useCart();
  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
      className="relative inline-flex h-10 items-center gap-2 border border-line px-3 font-mono text-[11px] text-muted transition-colors hover:border-fg hover:text-fg"
    >
      <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
      <span aria-hidden>{ready ? String(count).padStart(2, "0") : "--"}</span>
    </Link>
  );
}
