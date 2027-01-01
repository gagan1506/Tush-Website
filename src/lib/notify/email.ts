import "server-only";
import { escapeHtml } from "@/lib/security/sanitize";
import { merchUrl, SITE } from "@/lib/site";
import { formatPaise } from "@/lib/utils";
import { logError } from "@/lib/security/errors";

/**
 * Transactional email via the Resend REST API (https://resend.com/docs/api-reference).
 * Templates are plain, table-free HTML in the same monochrome editorial style
 * as the site. Every interpolated value passes through escapeHtml().
 */

type SendArgs = { to: string; subject: string; html: string; text: string };

export async function sendEmail({ to, subject, html, text }: SendArgs): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    logError(new Error("Email not configured"), { scope: "email", subject });
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      logError(new Error(`Resend HTTP ${res.status}: ${await res.text()}`), { scope: "email", subject });
      return false;
    }
    return true;
  } catch (err) {
    logError(err, { scope: "email", subject });
    return false;
  }
}

export type EmailOrder = {
  id: string;
  email: string;
  shipName: string;
  totalPaise: number;
  items: { productName: string; size: string; quantity: number; unitPricePaise: number }[];
  courierName?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
};

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#09090b;color:#f4f4f5;font-family:Helvetica,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:40px 24px">
  <p style="letter-spacing:.32em;font-size:11px;text-transform:uppercase;color:#a1a1aa;margin:0 0 32px">${escapeHtml(SITE.name)} / Merch</p>
  <h1 style="font-family:Georgia,serif;font-weight:400;font-size:28px;margin:0 0 24px;border-bottom:1px solid #27272a;padding-bottom:24px">${escapeHtml(title)}</h1>
  ${body}
  <p style="font-size:12px;color:#71717a;margin-top:48px;border-top:1px solid #27272a;padding-top:16px">
    You are receiving this because you placed an order at ${escapeHtml(merchUrl("/"))}.
  </p>
</div></body></html>`;
}

function itemsTable(order: EmailOrder) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #27272a">${escapeHtml(i.productName)} / ${escapeHtml(i.size)} x ${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #27272a;text-align:right">${escapeHtml(formatPaise(i.unitPricePaise * i.quantity))}</td></tr>`,
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:14px;color:#d4d4d8">${rows}
<tr><td style="padding:12px 0;font-weight:bold">Total</td><td style="padding:12px 0;text-align:right;font-weight:bold">${escapeHtml(formatPaise(order.totalPaise))}</td></tr></table>`;
}

function button(href: string, label: string) {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin-top:24px;padding:14px 24px;border:1px solid #f4f4f5;color:#f4f4f5;text-decoration:none;letter-spacing:.2em;font-size:12px;text-transform:uppercase">${escapeHtml(label)}</a>`;
}

export function orderConfirmationEmail(order: EmailOrder) {
  const url = merchUrl(`/orders/${order.id}`);
  return {
    to: order.email,
    subject: `Order confirmed - #${order.id.slice(-8).toUpperCase()}`,
    html: layout(
      "Your order is confirmed.",
      `<p style="color:#d4d4d8;line-height:1.6">Thank you, ${escapeHtml(order.shipName)}. Payment was received and your merch is queued for print-on-demand production. Every piece is printed to order, so please allow 7-12 working days for dispatch.</p>
${itemsTable(order)}
${button(url, "Track your order")}`,
    ),
    text: `Your Tushara order #${order.id} is confirmed. Total ${formatPaise(order.totalPaise)}. Track it at ${url}`,
  };
}

export function inProductionEmail(order: EmailOrder) {
  const url = merchUrl(`/orders/${order.id}`);
  return {
    to: order.email,
    subject: `In production - #${order.id.slice(-8).toUpperCase()}`,
    html: layout(
      "Your merch is being printed.",
      `<p style="color:#d4d4d8;line-height:1.6">Your order has entered production at our print partner. We will email you a tracking number as soon as it ships.</p>
${button(url, "View order status")}`,
    ),
    text: `Your Tushara order #${order.id} is now being printed. Status: ${url}`,
  };
}

export function shippedEmail(order: EmailOrder) {
  const url = merchUrl(`/orders/${order.id}`);
  const trackingLine = order.trackingNumber
    ? `<p style="color:#d4d4d8;line-height:1.6;font-family:monospace;border:1px solid #27272a;padding:16px">${escapeHtml(order.courierName ?? "Courier")} / ${escapeHtml(order.trackingNumber)}</p>`
    : "";
  return {
    to: order.email,
    subject: `Shipped - #${order.id.slice(-8).toUpperCase()}`,
    html: layout(
      "Your order has shipped.",
      `<p style="color:#d4d4d8;line-height:1.6">Good news, ${escapeHtml(order.shipName)}. Your package is on its way.</p>
${trackingLine}
${order.trackingUrl ? button(order.trackingUrl, "Track with courier") : ""}
${button(url, "Order status")}`,
    ),
    text: `Your Tushara order #${order.id} shipped via ${order.courierName ?? "courier"}, tracking ${order.trackingNumber ?? "-"}. ${order.trackingUrl ?? url}`,
  };
}
