"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/guards";
import { verifyCsrf } from "@/lib/security/csrf";
import { logError, PublicError } from "@/lib/security/errors";
import { checklistSchema, CHECKLIST_STEPS } from "@/lib/validation";
import { completeChecklistStep, markDelivered, undoChecklistStep } from "@/lib/orders";
import { prisma } from "@/lib/db";

export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Every admin mutation passes three gates:
 *   1. assertAdmin()  - fresh whitelist / DB-role check (not just the JWT)
 *   2. verifyCsrf()   - signed double-submit token + Origin check
 *   3. zod schema     - input shape and sanitisation
 */
async function run(csrfToken: unknown, fn: (admin: { id: string; email: string }) => Promise<void>): Promise<ActionResult> {
  try {
    const admin = await assertAdmin();
    const origin = (await headers()).get("origin");
    if (!(await verifyCsrf(typeof csrfToken === "string" ? csrfToken : null, origin))) {
      throw new PublicError("Your session expired. Refresh the page and try again.", 403);
    }
    await fn(admin);
    revalidatePath("/shop/admin");
    return { ok: true };
  } catch (err) {
    if (err instanceof PublicError) return { ok: false, error: err.message };
    if (err instanceof z.ZodError) return { ok: false, error: err.issues[0]?.message ?? "Invalid input." };
    if (err instanceof Error && err.message === "Forbidden") return { ok: false, error: "Not authorised." };
    const ref = logError(err, { scope: "admin-action" });
    return { ok: false, error: `Unexpected error. Reference: ${ref}` };
  }
}

export async function completeStepAction(input: unknown): Promise<ActionResult> {
  const parsed = checklistSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  const { csrfToken, ...data } = parsed.data;
  return run(csrfToken, (admin) =>
    completeChecklistStep(admin, { ...data, trackingUrl: data.trackingUrl || undefined }),
  );
}

const undoSchema = z.object({ orderId: z.string().cuid(), step: z.enum(CHECKLIST_STEPS), csrfToken: z.string() });

export async function undoStepAction(input: unknown): Promise<ActionResult> {
  const parsed = undoSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input." };
  return run(parsed.data.csrfToken, (admin) => undoChecklistStep(admin, parsed.data.orderId, parsed.data.step));
}

const deliveredSchema = z.object({ orderId: z.string().cuid(), csrfToken: z.string() });

export async function markDeliveredAction(input: unknown): Promise<ActionResult> {
  const parsed = deliveredSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input." };
  return run(parsed.data.csrfToken, (admin) => markDelivered(admin, parsed.data.orderId));
}

const stockSchema = z.object({
  variantId: z.string().cuid(),
  stock: z.coerce.number().int().min(0).max(100_000),
  csrfToken: z.string(),
});

export async function updateStockAction(input: unknown): Promise<ActionResult> {
  const parsed = stockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Stock must be a whole number from 0 to 100000." };
  return run(parsed.data.csrfToken, async () => {
    await prisma.productVariant.update({ where: { id: parsed.data.variantId }, data: { stock: parsed.data.stock } });
  });
}
