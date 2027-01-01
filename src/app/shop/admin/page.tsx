import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/guards";
import { adminOrderStats, listAdminOrders } from "@/lib/orders";
import { listInventory } from "@/lib/catalog";
import { cn, formatDate, formatPaise } from "@/lib/utils";
import { VendorChecklist } from "@/components/admin/vendor-checklist";
import { StockEditor } from "@/components/admin/stock-editor";
import { STATUS_LABEL } from "@/components/shop/status-label";

export const dynamic = "force-dynamic";

const FILTERS: (OrderStatus | "ALL")[] = ["ALL", "PAID", "IN_PRODUCTION", "SHIPPED", "DELIVERED", "PAYMENT_FAILED", "PENDING_PAYMENT"];

type Props = { searchParams: Promise<{ status?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const admin = await requireAdmin();
  const { status: raw } = await searchParams;
  const status = FILTERS.includes(raw as OrderStatus) && raw !== "ALL" ? (raw as OrderStatus) : undefined;

  const [orders, stats, inventory] = await Promise.all([
    listAdminOrders(admin, status),
    adminOrderStats(admin),
    listInventory(),
  ]);

  const tiles = [
    { label: "To fulfil", value: stats.counts.PAID ?? 0 },
    { label: "In production", value: stats.counts.IN_PRODUCTION ?? 0 },
    { label: "Shipped", value: stats.counts.SHIPPED ?? 0 },
    { label: "Delivered", value: stats.counts.DELIVERED ?? 0 },
    { label: "Revenue", value: formatPaise(stats.revenuePaise) },
  ];

  return (
    <div className="container-editorial pt-16">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="eyebrow">Admin / {admin.email}</p>
          <h1 className="display mt-4 text-6xl md:text-7xl">Dashboard</h1>
        </div>
      </header>

      <dl className="mt-10 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-5">
        {tiles.map((t) => (
          <div key={t.label} className="bg-ink p-5">
            <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{t.label}</dt>
            <dd className="mt-3 font-display text-4xl">{t.value}</dd>
          </div>
        ))}
      </dl>

      {/* Orders */}
      <section aria-labelledby="orders-title" className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-4">
          <h2 id="orders-title" className="display text-4xl">Orders</h2>
          <nav aria-label="Filter orders" className="flex flex-wrap gap-px border border-line bg-line">
            {FILTERS.map((f) => {
              const active = (f === "ALL" && !status) || f === status;
              return (
                <Link
                  key={f}
                  href={f === "ALL" ? "/admin" : `/admin?status=${f}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "bg-ink px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em]",
                    active ? "bg-fg text-ink" : "text-muted hover:text-fg",
                  )}
                >
                  {f === "ALL" ? "All" : STATUS_LABEL[f]}
                </Link>
              );
            })}
          </nav>
        </div>

        {orders.length === 0 ? (
          <p className="py-10 text-muted">No orders in this view.</p>
        ) : (
          <ul>
            {orders.map((o) => (
              <li key={o.id} className="grid gap-8 border-b border-line py-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <p className="font-mono text-lg">#{o.id.slice(-8).toUpperCase()}</p>
                    <p className="border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em]">{STATUS_LABEL[o.status]}</p>
                  </div>
                  <p className="mt-2 font-mono text-xs text-muted">
                    {formatDate(o.createdAt, { dateStyle: "medium", timeStyle: "short" })} / {o.email}
                  </p>

                  <ul className="mt-5 border-t border-line text-sm">
                    {o.items.map((i) => (
                      <li key={i.id} className="flex justify-between border-b border-line py-2">
                        <span>
                          {i.productName} <span className="font-mono text-xs text-muted">/ {i.size} x {i.quantity}</span>
                        </span>
                        <span className="font-mono text-xs">{formatPaise(i.unitPricePaise * i.quantity)}</span>
                      </li>
                    ))}
                    <li className="flex justify-between py-2 font-mono text-xs">
                      <span className="text-muted">Total (incl. shipping)</span>
                      <span>{formatPaise(o.totalPaise)}</span>
                    </li>
                  </ul>

                  <address className="mt-4 border-l border-line pl-4 text-xs not-italic leading-5 text-muted">
                    {o.shipName}, +91 {o.shipPhone}
                    <br />
                    {o.shipLine1}
                    {o.shipLine2 ? `, ${o.shipLine2}` : ""}
                    <br />
                    {o.shipCity}, {o.shipState} {o.shipPostal}
                  </address>

                  {o.events.length > 0 && (
                    <details className="mt-4">
                      <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-muted hover:text-fg">Activity</summary>
                      <ul className="mt-2 space-y-1 font-mono text-[11px] text-muted">
                        {o.events.map((e) => (
                          <li key={e.id}>
                            {formatDate(e.createdAt, { dateStyle: "short", timeStyle: "short" })} / {e.message} {e.actor ? `(${e.actor})` : ""}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>

                <div className="lg:col-span-6 lg:col-start-7">
                  <p className="eyebrow mb-3">Vendor checklist</p>
                  <VendorChecklist
                    order={{
                      id: o.id,
                      status: o.status,
                      stepVerifiedAt: o.stepVerifiedAt?.toISOString() ?? null,
                      stepVendorPlacedAt: o.stepVendorPlacedAt?.toISOString() ?? null,
                      stepPrintingAt: o.stepPrintingAt?.toISOString() ?? null,
                      stepTrackingAt: o.stepTrackingAt?.toISOString() ?? null,
                      stepNotifiedAt: o.stepNotifiedAt?.toISOString() ?? null,
                      vendorOrderRef: o.vendorOrderRef,
                      courierName: o.courierName,
                      trackingNumber: o.trackingNumber,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Inventory */}
      <section aria-labelledby="inventory-title" className="mt-20">
        <h2 id="inventory-title" className="display border-b border-line pb-4 text-4xl">Inventory</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-line text-left font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                <th scope="col" className="py-3 font-normal">Product</th>
                <th scope="col" className="py-3 font-normal">Size</th>
                <th scope="col" className="py-3 font-normal">SKU</th>
                <th scope="col" className="py-3 text-right font-normal">Stock</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((v) => (
                <tr key={v.id} className="border-b border-line">
                  <td className="py-3">{v.product.name}</td>
                  <td className="py-3 font-mono text-xs">{v.size}</td>
                  <td className="py-3 font-mono text-xs text-muted">{v.sku}</td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3">
                      {v.stock <= 5 && <span className="font-mono text-[10px] uppercase tracking-[0.16em]">{v.stock === 0 ? "Out" : "Low"}</span>}
                      <StockEditor variantId={v.id} stock={v.stock} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
