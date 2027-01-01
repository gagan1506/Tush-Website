"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/shop/cart-provider";
import { cn } from "@/lib/utils";

type Variant = { id: string; size: string; stock: number };
type Props = {
  product: { slug: string; name: string; image: string; pricePaise: number };
  variants: Variant[];
};

export function AddToCart({ product, variants }: Props) {
  const { add } = useCart();
  const single = variants.length === 1 ? variants[0] : undefined;
  const [selected, setSelected] = useState<string | null>(single?.id ?? null);
  const [added, setAdded] = useState(false);
  const variant = variants.find((v) => v.id === selected);

  function onAdd() {
    if (!variant) return;
    add({
      variantId: variant.id,
      slug: product.slug,
      name: product.name,
      size: variant.size,
      image: product.image,
      pricePaise: product.pricePaise,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="space-y-6">
      {!single && (
        <fieldset>
          <legend className="field-label">Size</legend>
          <div className="grid grid-cols-5 gap-px border border-line bg-line">
            {variants.map((v) => {
              const soldOut = v.stock <= 0;
              const active = selected === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={soldOut}
                  aria-pressed={active}
                  onClick={() => setSelected(v.id)}
                  className={cn(
                    "h-12 bg-ink font-mono text-xs uppercase transition-colors",
                    active ? "bg-fg text-ink" : "hover:bg-surface",
                    soldOut && "cursor-not-allowed text-muted line-through opacity-50",
                  )}
                >
                  {v.size}
                  <span className="sr-only">{soldOut ? " (sold out)" : ""}</span>
                </button>
              );
            })}
          </div>
          {variant && variant.stock <= 5 && (
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Only {variant.stock} left</p>
          )}
        </fieldset>
      )}

      <Button size="lg" className="w-full" disabled={!variant || variant.stock <= 0} onClick={onAdd}>
        {added ? <Check className="h-4 w-4" strokeWidth={1.5} /> : <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />}
        <span aria-live="polite">{added ? "Added to cart" : variant ? "Add to cart" : "Select a size"}</span>
      </Button>
    </div>
  );
}
