import type { OrderStatus } from "@prisma/client";
import { Check } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

type Props = {
  status: OrderStatus;
  paidAt: Date | null;
  stepPrintingAt: Date | null;
  stepTrackingAt: Date | null;
  deliveredAt: Date | null;
};

const STEPS = ["Order Placed", "In Production", "Shipped", "Delivered"] as const;

function currentIndex(status: OrderStatus) {
  switch (status) {
    case "PAID":
      return 0;
    case "IN_PRODUCTION":
      return 1;
    case "SHIPPED":
      return 2;
    case "DELIVERED":
      return 3;
    default:
      return -1;
  }
}

/** Customer-facing 4-step progress bar. */
export function OrderProgress(props: Props) {
  const idx = currentIndex(props.status);
  const dates = [props.paidAt, props.stepPrintingAt, props.stepTrackingAt, props.deliveredAt];

  return (
    <div>
      <div className="relative mb-6 h-px bg-line" aria-hidden>
        <div
          className="absolute inset-y-0 left-0 bg-fg transition-[width] duration-1000 ease-cinematic"
          style={{ width: idx < 0 ? "0%" : `${(idx / (STEPS.length - 1)) * 100}%` }}
        />
      </div>
      <ol className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4" aria-label="Order progress">
        {STEPS.map((label, i) => {
          const done = i <= idx;
          const current = i === idx;
          const date = dates[i];
          return (
            <li
              key={label}
              aria-current={current ? "step" : undefined}
              className={cn("flex flex-col gap-4 bg-ink p-5", done ? "text-fg" : "text-muted")}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center border font-mono text-[11px]",
                  done ? "border-fg bg-fg text-ink" : "border-line",
                )}
              >
                {done ? <Check className="h-4 w-4" strokeWidth={2} /> : String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em]">{label}</span>
              <span className="font-mono text-[10px] text-muted">{done && date ? formatDate(date, { dateStyle: "medium", timeStyle: "short" }) : "\u00a0"}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
