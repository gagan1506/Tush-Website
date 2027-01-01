import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import { formatPaise } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Merch",
  description: "Official Tushara merch: tees, hoodies and accessories printed to order and shipped across India.",
  path: "/",
  site: "merch",
});

export default async function ShopIndexPage() {
  const products = await listProducts();

  return (
    <>
      <section className="container-editorial pb-16 pt-24">
        <p className="eyebrow">Official store</p>
        <h1 className="display mt-6 text-7xl md:text-9xl">Merch</h1>
      </section>

      <section aria-label="Products" className="container-editorial">
        {products.length === 0 ? (
          <p className="border border-line p-10 text-muted">New merch is being printed. Check back soon.</p>
        ) : (
          <ul className="grid grid-cols-1 border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, i) => {
              const inStock = p.variants.some((v) => v.stock > 0);
              return (
                <li key={p.id} className="border-b border-r border-line">
                  <Link href={`/products/${p.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-surface">
                      {p.images[0] && (
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          fill
                          sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-cinematic group-hover:scale-[1.03]"
                        />
                      )}
                      {!inStock && (
                        <span className="absolute left-0 top-0 border-b border-r border-line bg-ink px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                          Sold out
                        </span>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-4 p-5">
                      <div>
                        <p className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</p>
                        <h2 className="mt-1 font-display text-2xl">{p.name}</h2>
                      </div>
                      <p className="font-mono text-sm">{formatPaise(p.pricePaise)}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
