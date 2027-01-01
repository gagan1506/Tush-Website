"use client";

import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCsrf } from "@/hooks/use-csrf";
import { BOOKING_TYPES, contactSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

const TYPE_LABELS: Record<(typeof BOOKING_TYPES)[number], string> = {
  general: "General message",
  "live-booking": "Live booking",
  press: "Press / Interview",
  "sync-licensing": "Sync / Licensing",
  collaboration: "Collaboration",
};

type Errors = Partial<Record<"name" | "email" | "subject" | "bookingType" | "message" | "form", string>>;

export function ContactForm() {
  const getCsrf = useCsrf();
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;

    // Client-side validation (same schema the server enforces)
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof Errors] ??= issue.message;
      setErrors(next);
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": await getCsrf() },
        body: JSON.stringify(raw),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) {
        setErrors({ ...(json.fields ?? {}), form: json.error ?? "Could not send your message." });
        setStatus("idle");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setErrors({ form: "Network error. Please try again." });
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="border border-line p-8">
        <Check className="h-6 w-6" strokeWidth={1.5} />
        <p className="display mt-6 text-4xl">Message received.</p>
        <p className="mt-4 text-sm leading-6 text-muted">
          Thank you for writing. Someone from the band or management will reply within three working days.
        </p>
        <Button variant="outline" className="mt-8" onClick={() => setStatus("idle")}>
          Send another
        </Button>
      </div>
    );
  }

  const field = (name: keyof Errors) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: cn("field", errors[name] && "border-fg"),
  });
  const ErrorText = ({ name }: { name: keyof Errors }) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fg">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 sm:grid-cols-2">
      <div>
        <label htmlFor="name" className="field-label">Name</label>
        <input id="name" name="name" autoComplete="name" required maxLength={80} {...field("name")} />
        <ErrorText name="name" />
      </div>
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} {...field("email")} />
        <ErrorText name="email" />
      </div>
      <div>
        <label htmlFor="subject" className="field-label">Subject</label>
        <input id="subject" name="subject" required maxLength={140} {...field("subject")} />
        <ErrorText name="subject" />
      </div>
      <div>
        <label htmlFor="bookingType" className="field-label">Booking type</label>
        <select id="bookingType" name="bookingType" defaultValue="" required {...field("bookingType")}>
          <option value="" disabled>
            Select
          </option>
          {BOOKING_TYPES.map((t) => (
            <option key={t} value={t} className="bg-ink">
              {TYPE_LABELS[t]}
            </option>
          ))}
        </select>
        <ErrorText name="bookingType" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className="field-label">Message</label>
        <textarea id="message" name="message" rows={7} required maxLength={4000} {...field("message")} />
        <ErrorText name="message" />
      </div>

      {/* Honeypot (hidden from humans and assistive tech) */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p role="alert" className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg">
          {errors.form}
        </p>
        <Button type="submit" size="lg" disabled={status === "sending"}>
          {status === "sending" ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} /> : null}
          Send inquiry
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Button>
      </div>
    </form>
  );
}
