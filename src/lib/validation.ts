import { z } from "zod";
import { sanitizeLine, sanitizeText } from "@/lib/security/sanitize";

/**
 * Shared zod schemas. Imported by client forms (instant validation) and by
 * the API routes / server actions (authoritative validation). Transforms
 * sanitise every free-text field.
 */

const line = (min: number, max: number, label: string) =>
  z
    .string({ required_error: `${label} is required.` })
    .transform((v) => sanitizeLine(v, max))
    .pipe(z.string().min(min, `${label} must be at least ${min} characters.`).max(max));

export const BOOKING_TYPES = ["general", "live-booking", "press", "sync-licensing", "collaboration"] as const;

export const contactSchema = z.object({
  name: line(2, 80, "Name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254),
  subject: line(3, 140, "Subject"),
  bookingType: z.enum(BOOKING_TYPES, { errorMap: () => ({ message: "Choose an inquiry type." }) }),
  message: z
    .string()
    .transform((v) => sanitizeText(v, 4000))
    .pipe(z.string().min(20, "Message must be at least 20 characters.").max(4000)),
  // Honeypot: real users never see or fill this field.
  website: z.string().max(0).optional().or(z.literal("")),
});
export type ContactInput = z.input<typeof contactSchema>;

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
] as const;
export { INDIAN_STATES };

export const shippingSchema = z.object({
  name: line(2, 80, "Full name"),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
  line1: line(4, 120, "Address line 1"),
  line2: z.string().transform((v) => sanitizeLine(v, 120)).optional(),
  city: line(2, 60, "City"),
  state: z.enum(INDIAN_STATES, { errorMap: () => ({ message: "Choose a state." }) }),
  postal: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
});

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().cuid(),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(20),
  shipping: shippingSchema,
});
export type CheckoutInput = z.input<typeof checkoutSchema>;

export const CHECKLIST_STEPS = ["verified", "vendorPlaced", "printing", "tracking", "notified"] as const;
export type ChecklistStep = (typeof CHECKLIST_STEPS)[number];

export const checklistSchema = z.object({
  orderId: z.string().cuid(),
  step: z.enum(CHECKLIST_STEPS),
  csrfToken: z.string().min(10),
  vendorOrderRef: z.string().transform((v) => sanitizeLine(v, 80)).optional(),
  courierName: z.string().transform((v) => sanitizeLine(v, 60)).optional(),
  trackingNumber: z
    .string()
    .transform((v) => sanitizeLine(v, 60))
    .pipe(z.string().regex(/^[A-Za-z0-9-]*$/, "Tracking numbers may only contain letters, digits and dashes."))
    .optional(),
  trackingUrl: z.string().trim().url().startsWith("https://", "Tracking URL must be https.").max(500).optional().or(z.literal("")),
});
