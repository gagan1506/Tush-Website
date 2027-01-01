"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Loader2, RotateCcw } from "lucide-react";
import { completeStepAction, markDeliveredAction, undoStepAction, type ActionResult } from "@/app/shop/admin/actions";
import { Button } from "@/components/ui/button";
import { useCsrf } from "@/hooks/use-csrf";
import type { ChecklistStep } from "@/lib/validation";
import { cn, formatDate } from "@/lib/utils";

export type ChecklistOrder = {
  id: string;
  status: string;
  stepVerifiedAt: string | null;
  stepVendorPlacedAt: string | null;
  stepPrintingAt: string | null;
  stepTrackingAt: string | null;
  stepNotifiedAt: string | null;
  vendorOrderRef: string | null;
  courierName: string | null;
  trackingNumber: string | null;
};

const STEPS: { key: ChecklistStep; field: keyof ChecklistOrder; label: string; hint: string }[] = [
  { key: "verified", field: "stepVerifiedAt", label: "Order Details Verified", hint: "Address and sizing checked" },
  { key: "vendorPlaced", field: "stepVendorPlacedAt", label: "Placed on Vendor Site", hint: "POD supplier order submitted" },
  { key: "printing", field: "stepPrintingAt", label: "Printing", hint: "Item in production. Emails the customer." },
  { key: "tracking", field: "stepTrackingAt", label: "Tracking Received", hint: "Courier tracking number attached" },
  { key: "notified", field: "stepNotifiedAt", label: "Notified Customer", hint: "Sends the shipped email with tracking" },
];

/** Interactive 5-step print-on-demand fulfilment checklist. */
export function VendorChecklist({ order }: { order: ChecklistOrder }) {
  const router = useRouter();
  const getCsrf = useCsrf();
  const [pending, startTransition] = useTransition();
  const [busyStep, setBusyStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fulfillable = ["PAID", "IN_PRODUCTION", "SHIPPED"].includes(order.status);
  const nextIdx = STEPS.findIndex((s) => !order[s.field]);
  const lastDoneIdx = nextIdx === -1 ? STEPS.length - 1 : nextIdx - 1;

  function exec(key: string, fn: (csrf: string) => Promise<ActionResult>) {
    setError(null);
    setBusyStep(key);
    startTransition(async () => {
      const res = await fn(await getCsrf());
      if (!res.ok) setError(res.error);
      setBusyStep(null);
      router.refresh();
    });
  }

  function onComplete(step: ChecklistStep, form?: HTMLFormElement) {
    const extra = form ? (Object.fromEntries(new FormData(form)) as Record<string, string>) : {};
    exec(step, (csrfToken) => completeStepAction({ orderId: order.id, step, csrfToken, ...extra }));
  }

  return (
    <div>
      <ol className="border-t border-line">
        {STEPS.map((s, i) => {
          const doneAt = order[s.field] as string | null;
          const isNext = i === nextIdx && fulfillable;
          const canUndo = i === lastDoneIdx && s.key !== "notified" && !!doneAt;
          const needsForm = isNext && (s.key === "vendorPlaced" || s.key === "tracking");

          return (
            <li key={s.key} className={cn("border-b border-line py-4", !doneAt && !isNext && "opacity-50")}>
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={!!doneAt}
                  aria-label={`${s.label}${doneAt ? " (completed)" : ""}`}
                  disabled={!isNext || needsForm || pending}
                  onClick={() => onComplete(s.key)}
                  className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border transition-colors",
                    doneAt ? "border-fg bg-fg text-ink" : "border-line",
                    isNext && !needsForm && "hover:border-fg",
                  )}
                >
                  {busyStep === s.key ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                  ) : doneAt ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : null}
                </button>

                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm">
                      <span className="mr-2 font-mono text-[11px] text-muted">{i + 1}.</span>
                      {s.label}
                    </p>
                    {doneAt && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        {formatDate(doneAt, { dateStyle: "medium", timeStyle: "short" })}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {s.key === "vendorPlaced" && order.vendorOrderRef ? `Vendor ref ${order.vendorOrderRef}` : null}
                    {s.key === "tracking" && order.trackingNumber ? `${order.courierName} / ${order.trackingNumber}` : null}
                    {!(s.key === "vendorPlaced" && order.vendorOrderRef) && !(s.key === "tracking" && order.trackingNumber) && s.hint}
                  </p>

                  {needsForm && (
                    <form
                      className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
                      onSubmit={(e) => {
                        e.preventDefault();
                        onComplete(s.key, e.currentTarget);
                      }}
                    >
                      {s.key === "vendorPlaced" ? (
                        <input name="vendorOrderRef" placeholder="Vendor order reference (optional)" maxLength={80} className="field sm:col-span-2" aria-label="Vendor order reference" />
                      ) : (
                        <>
                          <input name="courierName" required placeholder="Courier (e.g. Delhivery)" maxLength={60} className="field" aria-label="Courier name" />
                          <input name="trackingNumber" required placeholder="Tracking number" maxLength={60} pattern="[A-Za-z0-9-]+" className="field" aria-label="Tracking number" />
                          <input name="trackingUrl" type="url" placeholder="https://tracking link (optional)" maxLength={500} className="field sm:col-span-2" aria-label="Tracking URL" />
                        </>
                      )}
                      <Button type="submit" size="md" disabled={pending}>
                        {busyStep === s.key ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} /> : <Check className="h-4 w-4" strokeWidth={1.5} />}
                        Mark done
                      </Button>
                    </form>
                  )}
                </div>

                {canUndo && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => exec(`undo-${s.key}`, (csrfToken) => undoStepAction({ orderId: order.id, step: s.key, csrfToken }))}
                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted hover:text-fg"
                    aria-label={`Undo ${s.label}`}
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.5} /> Undo
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {order.stepNotifiedAt && order.status === "SHIPPED" && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          disabled={pending}
          onClick={() => exec("delivered", (csrfToken) => markDeliveredAction({ orderId: order.id, csrfToken }))}
        >
          Mark delivered
        </Button>
      )}

      {error && (
        <p role="alert" className="mt-4 border border-fg px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em]">
          {error}
        </p>
      )}
    </div>
  );
}
