import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Truck } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { reconcilePendingOrder } from "@/lib/orders";
import { buildMetadata } from "@/lib/seo";
import { formatDate, formatPaise } from "@/lib/utils";
import { OrderProgress } from "@/components/shop/order-progress";
import { ClearCartOnPaid } from "@/components/shop/clear-cart-on-paid";
import { STATUS_LABEL } from "@/components/shop/status-label";
import { ButtonLink } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({ title: "Order status", path: "/orders", site: "merch", noIndex: true });

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }> };

export default async function OrderPage({ params, searchParams }: Props) {
  const [{ id }, { from }] = await Promise.all([params, searchParams]);
  if (!/^c[a-z0-9]{20,32}$/.test(id)) notFound();

  const user = await requireUser(`/orders/${id}`);
  // RLS guarantees a customer can only ever load their own order; for orders
  // still awaiting payment we reconcile with PhonePe's status API in case the
  // webhook has not arrived yet.
  const order = await reconcilePendingOrder(id, user.id);
  if (!order) notFound();

  const failed = order.status === "PAYMENT_FAILED" || order.status === "CANCELLED";
  const pending = order.status === "PENDING_PAYMENT";
  const paidJustNow = from === "payment" && !failed && !pending;

  return (
    <section className="container-editorial pt-16">
      {paidJustNow && <ClearCartOnPaid />}
      <Link href="/orders" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-muted hover:text-fg">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> All orders
      </Link>

      <header className="mt-10 grid gap-6 border-b border-line pb-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <p className="eyebrow">Order #{order.id.slice(-8).toUpperCase()} / {formatDate(order.createdAt, { dateStyle: "long" })}</p>
          <h1 className="display mt-4 text-6xl md:text-7xl">{STATUS_LABEL[order.status]}</h1>
        </div>
        <p className="font-mono text-2xl md:col-span-4 md:self-end md:text-right">{formatPaise(order.totalPaise)}</p>
      </header>

      {pending && (
        <div role="status" className="mt-10 border border-line p-6 text-sm leading-6 text-muted">
          We are waiting for PhonePe to confirm your payment. This usually takes a few seconds. Refresh this page in a
          moment. If money was debited and the order does not update within 30 minutes, contact us with this order number.
        </div>
      )}

      {failed && (
        <div role="alert" className="mt-10 border border-fg p-6">
          <p className="text-sm leading-6">
            Your payment did not go through and no order was placed. Any amount debited will be refunded automatically
            by your bank within 5-7 working days.
          </p>
          <ButtonLink href="/cart" variant="outline" className="mt-6">Return to cart</ButtonLink>
        </div>
      )}

      {!pending && !failed && (
        <div className="mt-10">
          <OrderProgress
            status={order.status}
            paidAt={order.paidAt}
            stepPrintingAt={order.stepPrintingAt}
            stepTrackingAt={order.stepTrackingAt}
            deliveredAt={order.deliveredAt}
          />
        </div>
      )}

      {order.trackingNumber && (
        <div className="mt-10 flex flex-col gap-4 border border-line p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Truck className="h-5 w-5" strokeWidth={1.5} />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{order.courierName ?? "Courier"}</p>
              <p className="mt-1 select-all font-mono text-lg">{order.trackingNumber}</p>
            </div>
          </div>
          {order.trackingUrl && (
            <a
              href={order.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-line px-5 py-3 font-mono text-[11px] uppercase tracking-[0.24em] hover:border-fg"
            >
              Track package <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          )}
        </div>
      )}

      <div className="mt-16 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="eyebrow mb-4">Items</p>
          <ul className="border-t border-line">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 border-b border-line py-4">
                <span>
                  {i.productName} <span className="text-muted">/ {i.size} x {i.quantity}</span>
                </span>
                <span className="font-mono text-sm">{formatPaise(i.unitPricePaise * i.quantity)}</span>
              </li>
            ))}
            <li className="flex justify-between border-b border-line py-3 font-mono text-xs uppercase tracking-[0.16em] text-muted">
              <span>Shipping</span>
              <span>{order.shippingPaise === 0 ? "Free" : formatPaise(order.shippingPaise)}</span>
            </li>
          </ul>
        </div>
        <address className="not-italic md:col-span-4 md:col-start-9">
          <p className="eyebrow mb-4">Ship to</p>
          <p className="text-sm leading-6 text-muted">
            {order.shipName}
            <br />
            {order.shipLine1}
            {order.shipLine2 && (
              <>
                <br />
                {order.shipLine2}
              </>
            )}
            <br />
            {order.shipCity}, {order.shipState} {order.shipPostal}
            <br />
            +91 {order.shipPhone}
          </p>
        </address>
      </div>
    </section>
  );
}
