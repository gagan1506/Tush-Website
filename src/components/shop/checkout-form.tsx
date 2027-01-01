"use client";

import { Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { useCart } from "@/components/shop/cart-provider";
import { useCsrf } from "@/hooks/use-csrf";
import { INDIAN_STATES, shippingSchema } from "@/lib/validation";
import { cn, formatPaise } from "@/lib/utils";

type Field = "name" | "phone" | "line1" | "line2" | "city" | "state" | "postal";
type Errors = Partial<Record<Field | "form", string>>;

export function CheckoutForm({ defaultName }: { defaultName?: string | null }) {
  const { lines, ready, subtotalPaise } = useCart();
  const getCsrf = useCsrf();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  if (!ready) return null;
  if (lines.length === 0) {
    return (
      <div className="mt-12 border border-line p-10">
        <p className="display text-3xl">Nothing to check out.</p>
        <ButtonLink href="/" variant="outline" className="mt-8">Browse merch</ButtonLink>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const shipping = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = shippingSchema.safeParse(shipping);
    if (!parsed.success) {
      const next: Errors = {};
      for (const i of parsed.error.issues) next[i.path[0] as Field] ??= i.message;
      setErrors(next);
      return;
    }

    setErrors({});
    setPending(true);
    try {
      const res = await fetch("/api/checkout/phonepe", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": await getCsrf() },
        body: JSON.stringify({
          items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
          shipping,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { redirectUrl?: string; error?: string; fields?: Record<string, string> };
      if (!res.ok || !json.redirectUrl) {
        const fieldErrors: Errors = {};
        for (const [k, v] of Object.entries(json.fields ?? {})) fieldErrors[k.replace(/^shipping\./, "") as Field] = v;
        setErrors({ ...fieldErrors, form: json.error ?? "Checkout failed. Please try again." });
        setPending(false);
        return;
      }
      // The cart is cleared on the order page once payment is confirmed, so a
      // cancelled or failed payment keeps the shopper's selection.
      window.location.assign(json.redirectUrl);
    } catch {
      setErrors({ form: "Network error. Please try again." });
      setPending(false);
    }
  }

  const f = (name: Field) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: cn("field", errors[name] && "border-fg"),
  });
  const Err = ({ name }: { name: Field }) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fg">
        {errors[name]}
      </p>
    ) : null;

  const shippingFee = subtotalPaise >= 199_900 ? 0 : 9_900;

  return (
    <form onSubmit={onSubmit} noValidate className="mt-12 grid gap-12 lg:grid-cols-12">
      <fieldset className="grid gap-6 sm:grid-cols-2 lg:col-span-7" disabled={pending}>
        <legend className="eyebrow mb-6 sm:col-span-2">Shipping address</legend>
        <div className="sm:col-span-2">
          <label htmlFor="name" className="field-label">Full name</label>
          <input {...f("name")} autoComplete="name" defaultValue={defaultName ?? ""} />
          <Err name="name" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="phone" className="field-label">Mobile (+91)</label>
          <input {...f("phone")} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} />
          <Err name="phone" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="line1" className="field-label">Address line 1</label>
          <input {...f("line1")} autoComplete="address-line1" />
          <Err name="line1" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="line2" className="field-label">Address line 2 (optional)</label>
          <input {...f("line2")} autoComplete="address-line2" />
          <Err name="line2" />
        </div>
        <div>
          <label htmlFor="city" className="field-label">City</label>
          <input {...f("city")} autoComplete="address-level2" />
          <Err name="city" />
        </div>
        <div>
          <label htmlFor="postal" className="field-label">PIN code</label>
          <input {...f("postal")} inputMode="numeric" autoComplete="postal-code" maxLength={6} />
          <Err name="postal" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="state" className="field-label">State / UT</label>
          <select {...f("state")} defaultValue="" autoComplete="address-level1">
            <option value="" disabled>Select</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s} className="bg-ink">{s}</option>
            ))}
          </select>
          <Err name="state" />
        </div>
      </fieldset>

      <aside className="lg:col-span-4 lg:col-start-9">
        <p className="eyebrow mb-6">Order summary</p>
        <ul className="border-t border-line">
          {lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
              <span>
                {l.name} <span className="text-muted">/ {l.size} x {l.quantity}</span>
              </span>
              <span className="font-mono">{formatPaise(l.pricePaise * l.quantity)}</span>
            </li>
          ))}
          <li className="flex justify-between border-b border-line py-3 font-mono text-xs uppercase tracking-[0.16em] text-muted">
            <span>Shipping</span>
            <span>{shippingFee === 0 ? "Free" : formatPaise(shippingFee)}</span>
          </li>
          <li className="flex justify-between py-4 font-mono text-sm">
            <span>Total</span>
            <span>{formatPaise(subtotalPaise + shippingFee)}</span>
          </li>
        </ul>

        <p role="alert" className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-fg">{errors.form}</p>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} /> : <Lock className="h-4 w-4" strokeWidth={1.5} />}
          Pay with PhonePe
        </Button>
        <p className="mt-4 text-xs leading-5 text-muted">
          You will be redirected to PhonePe to pay by UPI, QR code, credit / debit card or net banking. We never see your payment credentials.
        </p>
      </aside>
    </form>
  );
}
