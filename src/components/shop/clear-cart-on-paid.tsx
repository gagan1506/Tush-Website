"use client";

import { useEffect } from "react";
import { useCart } from "@/components/shop/cart-provider";

/** Empties the local cart once the order this shopper just paid for is confirmed. */
export function ClearCartOnPaid() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}
