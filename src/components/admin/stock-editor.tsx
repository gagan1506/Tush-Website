"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateStockAction } from "@/app/shop/admin/actions";
import { useCsrf } from "@/hooks/use-csrf";
import { cn } from "@/lib/utils";

export function StockEditor({ variantId, stock }: { variantId: string; stock: number }) {
  const router = useRouter();
  const getCsrf = useCsrf();
  const [value, setValue] = useState(String(stock));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const dirty = value !== String(stock);

  return (
    <form
      className="flex items-center justify-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const res = await updateStockAction({ variantId, stock: value, csrfToken: await getCsrf() });
          if (!res.ok) setError(res.error);
          router.refresh();
        });
      }}
    >
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Stock"
        aria-invalid={error ? true : undefined}
        title={error ?? undefined}
        className={cn("w-20 border bg-transparent px-2 py-1 text-right font-mono text-xs", error ? "border-fg" : "border-line", stock <= 5 && "text-fg")}
      />
      <button
        type="submit"
        disabled={!dirty || pending}
        className="border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] disabled:opacity-30 hover:enabled:border-fg"
      >
        Save
      </button>
    </form>
  );
}
