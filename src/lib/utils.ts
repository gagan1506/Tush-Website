import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

/** Formats an integer amount in paise as INR. */
export function formatPaise(paise: number) {
  return inr.format(paise / 100);
}

export function formatDate(date: Date | string, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  return new Intl.DateTimeFormat("en-IN", opts).format(typeof date === "string" ? new Date(date) : date);
}

/**
 * Validates a post-login / post-payment redirect target so it can only ever be
 * a same-origin relative path (prevents open redirects).
 */
export function safeRelativePath(input: string | null | undefined, fallback = "/") {
  if (!input) return fallback;
  if (!input.startsWith("/") || input.startsWith("//") || input.startsWith("/\\")) return fallback;
  if (/[\r\n\t]/.test(input)) return fallback;
  return input;
}
