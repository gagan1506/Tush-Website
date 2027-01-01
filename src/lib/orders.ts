import "server-only";
import { randomBytes } from "node:crypto";
import type { Order, OrderItem, OrderStatus, Prisma } from "@prisma/client";
import { withRls } from "@/lib/db";
import { PublicError, logError } from "@/lib/security/errors";
import type { PhonePeResult } from "@/lib/payments/phonepe";
import type { ChecklistStep } from "@/lib/validation";
import { z } from "zod";
import { checkoutSchema } from "@/lib/validation";
import {
  inProductionEmail,
  orderConfirmationEmail,
  sendEmail,
  shippedEmail,
  type EmailOrder,
} from "@/lib/notify/email";

export const FREE_SHIPPING_THRESHOLD_PAISE = 199_900;
export const FLAT_SHIPPING_PAISE = 9_900;

type OrderWithItems = Order & { items: OrderItem[] };

/** PhonePe merchantTransactionId: <= 35 chars, [A-Za-z0-9_-]. */
function newMerchantTransactionId() {
  return `TSH${Date.now().toString(36).toUpperCase()}${randomBytes(6).toString("hex").toUpperCase()}`;
}

function toEmailOrder(order: OrderWithItems): EmailOrder {
  return {
    id: order.id,
    email: order.email,
    shipName: order.shipName,
    totalPaise: order.totalPaise,
    items: order.items,
    courierName: order.courierName,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
  };
}

async function logEvent(tx: Prisma.TransactionClient, orderId: string, type: string, message: string, actor?: string) {
  await tx.orderEvent.create({ data: { orderId, type, message, actor } });
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

/**
 * Creates a PENDING_PAYMENT order. Prices are always read from the database;
 * the client only sends variant ids and quantities. Stock is reserved with a
 * conditional decrement, so two buyers can never oversell the last unit.
 */
export async function createPendingOrder(
  user: { id: string; email: string },
  input: z.output<typeof checkoutSchema>,
): Promise<OrderWithItems> {
  // Merge duplicate lines for the same variant.
  const qtyByVariant = new Map<string, number>();
  for (const i of input.items) qtyByVariant.set(i.variantId, (qtyByVariant.get(i.variantId) ?? 0) + i.quantity);

  return withRls({ role: "service" }, async (tx) => {
    const variants = await tx.productVariant.findMany({
      where: { id: { in: [...qtyByVariant.keys()] } },
      include: { product: true },
    });
    if (variants.length !== qtyByVariant.size) throw new PublicError("Some items in your cart are no longer available.");

    let subtotal = 0;
    const lines: Prisma.OrderItemCreateWithoutOrderInput[] = [];

    for (const v of variants) {
      const qty = qtyByVariant.get(v.id)!;
      if (!v.product.active) throw new PublicError(`${v.product.name} is no longer available.`);

      const reserved = await tx.productVariant.updateMany({
        where: { id: v.id, stock: { gte: qty } },
        data: { stock: { decrement: qty } },
      });
      if (reserved.count === 0) {
        throw new PublicError(`${v.product.name} (${v.size}) only has ${v.stock} left in stock.`, 409);
      }

      subtotal += v.product.pricePaise * qty;
      lines.push({
        variant: { connect: { id: v.id } },
        productName: v.product.name,
        size: v.size,
        unitPricePaise: v.product.pricePaise,
        quantity: qty,
      });
    }

    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : FLAT_SHIPPING_PAISE;
    const s = input.shipping;

    const order = await tx.order.create({
      data: {
        user: { connect: { id: user.id } },
        email: user.email,
        subtotalPaise: subtotal,
        shippingPaise: shipping,
        totalPaise: subtotal + shipping,
        shipName: s.name,
        shipPhone: s.phone,
        shipLine1: s.line1,
        shipLine2: s.line2 || null,
        shipCity: s.city,
        shipState: s.state,
        shipPostal: s.postal,
        merchantTransactionId: newMerchantTransactionId(),
        items: { create: lines },
      },
      include: { items: true },
    });
    await logEvent(tx, order.id, "ORDER_CREATED", "Order created, awaiting PhonePe payment.", "customer");
    return order;
  });
}

// ---------------------------------------------------------------------------
// Payment results (webhook + status-check fallback)
// ---------------------------------------------------------------------------

const FAILURE_CODES = new Set([
  "PAYMENT_ERROR",
  "PAYMENT_DECLINED",
  "TIMED_OUT",
  "PAYMENT_CANCELLED",
  "AUTHORIZATION_FAILED",
  "TRANSACTION_NOT_FOUND",
]);

/**
 * Idempotently applies a VERIFIED PhonePe result (signature-checked webhook
 * or server-to-server status response). Uses a conditional update on
 * status = PENDING_PAYMENT so concurrent webhook + redirect checks cannot
 * double-apply.
 */
export async function applyPaymentResult(result: PhonePeResult, source: "webhook" | "status-check") {
  const data = result.data;
  if (!data?.merchantTransactionId) return null;

  const outcome = await withRls({ role: "service" }, async (tx) => {
    const order = await tx.order.findUnique({
      where: { merchantTransactionId: data.merchantTransactionId },
      include: { items: true },
    });
    if (!order || order.status !== "PENDING_PAYMENT") return { order, transition: null as null | "PAID" | "FAILED" };

    const success = result.code === "PAYMENT_SUCCESS" && (data.state ?? "COMPLETED") === "COMPLETED";

    if (success) {
      if (data.amount !== order.totalPaise) {
        // Leave the order pending for manual review; persist the audit event
        // (the transaction commits) and raise an error log for alerting.
        await logEvent(tx, order.id, "AMOUNT_MISMATCH", `PhonePe reported ${data.amount} paise, expected ${order.totalPaise}.`, source);
        logError(new Error("PhonePe amount mismatch"), { orderId: order.id, reported: data.amount, expected: order.totalPaise, source });
        return { order, transition: null };
      }
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING_PAYMENT" },
        data: {
          status: "PAID",
          paidAt: new Date(),
          phonepeTransactionId: data.transactionId ?? null,
          paymentInstrument: data.paymentInstrument?.type ?? null,
        },
      });
      if (updated.count === 0) return { order, transition: null };
      await logEvent(tx, order.id, "PAYMENT_SUCCESS", `Paid via PhonePe (${data.paymentInstrument?.type ?? "unknown"}).`, source);
      return { order, transition: "PAID" as const };
    }

    if (FAILURE_CODES.has(result.code) || data.state === "FAILED") {
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING_PAYMENT" },
        data: { status: "PAYMENT_FAILED" },
      });
      if (updated.count === 0) return { order, transition: null };
      // Release the reserved stock.
      for (const item of order.items) {
        await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
      }
      await logEvent(tx, order.id, "PAYMENT_FAILED", `PhonePe code ${result.code}.`, source);
      return { order, transition: "FAILED" as const };
    }

    return { order, transition: null }; // still pending
  });

  if (outcome?.order && outcome.transition === "PAID") {
    const sent = await sendEmail(orderConfirmationEmail(toEmailOrder(outcome.order)));
    await withRls({ role: "service" }, (tx) =>
      logEvent(tx, outcome.order!.id, sent ? "EMAIL_CONFIRMATION" : "EMAIL_FAILED", sent ? "Order confirmation emailed." : "Order confirmation email failed.", "system"),
    );
  }
  return outcome;
}

// ---------------------------------------------------------------------------
// Customer reads (RLS: customer can only see their own orders)
// ---------------------------------------------------------------------------

export function getCustomerOrder(userId: string, orderId: string) {
  return withRls({ role: "customer", userId }, (tx) =>
    tx.order.findUnique({ where: { id: orderId }, include: { items: true } }),
  );
}

export function listCustomerOrders(userId: string) {
  return withRls({ role: "customer", userId }, (tx) =>
    tx.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
      take: 50,
    }),
  );
}

// ---------------------------------------------------------------------------
// Admin: print-on-demand vendor checklist
// ---------------------------------------------------------------------------

export const STEP_FIELDS = {
  verified: "stepVerifiedAt",
  vendorPlaced: "stepVendorPlacedAt",
  printing: "stepPrintingAt",
  tracking: "stepTrackingAt",
  notified: "stepNotifiedAt",
} as const satisfies Record<ChecklistStep, keyof Order>;

const STEP_ORDER: ChecklistStep[] = ["verified", "vendorPlaced", "printing", "tracking", "notified"];
const FULFILLABLE: OrderStatus[] = ["PAID", "IN_PRODUCTION", "SHIPPED"];

type AdvanceInput = {
  orderId: string;
  step: ChecklistStep;
  vendorOrderRef?: string;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
};

/** Completes a checklist step. Steps must be completed strictly in order. */
export async function completeChecklistStep(admin: { id: string; email: string }, input: AdvanceInput) {
  const idx = STEP_ORDER.indexOf(input.step);

  const { order, sideEffect } = await withRls({ role: "admin", userId: admin.id }, async (tx) => {
    const order = await tx.order.findUnique({ where: { id: input.orderId }, include: { items: true } });
    if (!order) throw new PublicError("Order not found.", 404);
    if (!FULFILLABLE.includes(order.status)) throw new PublicError(`Order is ${order.status} and cannot be fulfilled.`);
    if (order[STEP_FIELDS[input.step]]) throw new PublicError("Step already completed.");
    const prev = STEP_ORDER[idx - 1];
    if (prev && !order[STEP_FIELDS[prev]]) throw new PublicError("Complete the previous step first.");

    const now = new Date();
    const data: Prisma.OrderUpdateInput = {};
    let sideEffect: "production-email" | "shipped-email" | null = null;

    switch (input.step) {
      case "verified":
        data.stepVerifiedAt = now;
        break;
      case "vendorPlaced":
        data.stepVendorPlacedAt = now;
        data.vendorOrderRef = input.vendorOrderRef || null;
        break;
      case "printing":
        data.stepPrintingAt = now;
        data.status = "IN_PRODUCTION";
        sideEffect = "production-email";
        break;
      case "tracking":
        if (!input.courierName || !input.trackingNumber) throw new PublicError("Courier and tracking number are required.");
        data.stepTrackingAt = now;
        data.courierName = input.courierName;
        data.trackingNumber = input.trackingNumber;
        data.trackingUrl = input.trackingUrl || null;
        data.status = "SHIPPED";
        break;
      case "notified":
        // Marked complete only after the shipped email is accepted (below).
        sideEffect = "shipped-email";
        break;
    }

    const updated =
      Object.keys(data).length > 0
        ? await tx.order.update({ where: { id: order.id }, data, include: { items: true } })
        : order;
    // "notified" is only recorded once the email is accepted (EMAIL_SHIPPED below).
    if (input.step !== "notified") {
      await logEvent(tx, order.id, `STEP_${input.step.toUpperCase()}`, `Checklist step "${input.step}" completed.`, admin.email);
    }
    return { order: updated, sideEffect };
  });

  if (sideEffect === "production-email") {
    const sent = await sendEmail(inProductionEmail(toEmailOrder(order)));
    await withRls({ role: "admin", userId: admin.id }, (tx) =>
      logEvent(tx, order.id, sent ? "EMAIL_PRODUCTION" : "EMAIL_FAILED", sent ? "In-production email sent." : "In-production email failed.", "system"),
    );
  }

  if (sideEffect === "shipped-email") {
    const sent = await sendEmail(shippedEmail(toEmailOrder(order)));
    if (!sent) throw new PublicError("The shipping email could not be sent. Check RESEND_API_KEY and retry.", 502);
    await withRls({ role: "admin", userId: admin.id }, async (tx) => {
      await tx.order.update({ where: { id: order.id }, data: { stepNotifiedAt: new Date() } });
      await logEvent(tx, order.id, "EMAIL_SHIPPED", "Customer notified with tracking details.", admin.email);
    });
  }
}

/** Reverts the most recent step (except "notified": the email is already out). */
export async function undoChecklistStep(admin: { id: string; email: string }, orderId: string, step: ChecklistStep) {
  if (step === "notified") throw new PublicError("Customer notification cannot be undone.");
  const idx = STEP_ORDER.indexOf(step);
  const next = STEP_ORDER[idx + 1];

  await withRls({ role: "admin", userId: admin.id }, async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new PublicError("Order not found.", 404);
    if (!order[STEP_FIELDS[step]]) throw new PublicError("Step is not completed.");
    if (next && order[STEP_FIELDS[next]]) throw new PublicError("Undo later steps first.");

    const data: Prisma.OrderUpdateInput = { [STEP_FIELDS[step]]: null };
    if (step === "printing") data.status = "PAID";
    if (step === "tracking") data.status = "IN_PRODUCTION";

    await tx.order.update({ where: { id: orderId }, data });
    await logEvent(tx, orderId, `UNDO_${step.toUpperCase()}`, `Checklist step "${step}" reverted.`, admin.email);
  });
}

export async function markDelivered(admin: { id: string; email: string }, orderId: string) {
  await withRls({ role: "admin", userId: admin.id }, async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new PublicError("Order not found.", 404);
    if (!order.stepNotifiedAt) throw new PublicError("Notify the customer before marking delivered.");
    await tx.order.update({ where: { id: orderId }, data: { status: "DELIVERED", deliveredAt: new Date() } });
    await logEvent(tx, orderId, "DELIVERED", "Marked as delivered.", admin.email);
  });
}

export function listAdminOrders(admin: { id: string }, status?: OrderStatus) {
  return withRls({ role: "admin", userId: admin.id }, (tx) =>
    tx.order.findMany({
      where: status ? { status } : { status: { not: "PENDING_PAYMENT" } },
      orderBy: { createdAt: "desc" },
      include: { items: true, events: { orderBy: { createdAt: "desc" }, take: 5 } },
      take: 100,
    }),
  );
}

export function adminOrderStats(admin: { id: string }) {
  return withRls({ role: "admin", userId: admin.id }, async (tx) => {
    const [byStatus, revenue] = await Promise.all([
      tx.order.groupBy({ by: ["status"], _count: { _all: true } }),
      tx.order.aggregate({
        _sum: { totalPaise: true },
        where: { status: { in: ["PAID", "IN_PRODUCTION", "SHIPPED", "DELIVERED"] } },
      }),
    ]);
    return {
      counts: Object.fromEntries(byStatus.map((r) => [r.status, r._count._all])) as Partial<Record<OrderStatus, number>>,
      revenuePaise: revenue._sum.totalPaise ?? 0,
    };
  });
}

/** Used by the redirect landing to reconcile when the webhook is delayed. */
export async function reconcilePendingOrder(orderId: string, userId: string) {
  const order = await getCustomerOrder(userId, orderId);
  if (!order || order.status !== "PENDING_PAYMENT") return order;
  try {
    const { checkPaymentStatus } = await import("@/lib/payments/phonepe");
    const result = await checkPaymentStatus(order.merchantTransactionId);
    await applyPaymentResult(result, "status-check");
  } catch (err) {
    logError(err, { scope: "reconcilePendingOrder", orderId });
  }
  return getCustomerOrder(userId, orderId);
}
