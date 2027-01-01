import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { listCustomerOrders } from "@/lib/orders";
import { buildMetadata } from "@/lib/seo";
import { formatDate, formatPaise } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { STATUS_LABEL } from "@/components/shop/status-label";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({ title: "My orders", path: "/orders", site: "merch", noIndex: true });

export default async function OrdersPage() {
  const user = await requireUser("/orders");
  const orders = await listCustomerOrders(user.id);

  return (
    <section className="container-editorial pt-24">
      <p className="eyebrow">{user.email}</p>
      <h1 className="display mt-6 text-7xl md:text-8xl">My orders</h1>

      {orders.length === 0 ? (
        <div className="mt-12 border border-line p-10">
          <p className="display text-3xl">No orders yet.</p>
          <ButtonLink href="/" variant="outline" className="mt-8">Browse merch</ButtonLink>
        </div>
      ) : (
        <ul className="mt-12 border-t border-line">
          {orders.map((o) => (
            <li key={o.id} className="border-b border-line">
              <Link href={`/orders/${o.id}`} className="group grid grid-cols-2 items-center gap-4 py-6 md:grid-cols-[1fr_1fr_1fr_auto]">
                <span className="font-mono text-sm">#{o.id.slice(-8).toUpperCase()}</span>
                <span className="font-mono text-xs text-muted">{formatDate(o.createdAt)}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em]">{STATUS_LABEL[o.status]}</span>
                <span className="flex items-center gap-4 font-mono text-sm">
                  {formatPaise(o.totalPaise)}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
