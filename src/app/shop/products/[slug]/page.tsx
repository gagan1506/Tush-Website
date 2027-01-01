import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AddToCart } from "@/components/shop/add-to-cart";
import { JsonLd } from "@/components/seo/json-ld";
import { getProduct } from "@/lib/catalog";
import { buildMetadata, itemPageJsonLd } from "@/lib/seo";
import { formatPaise } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Not found" };
  return buildMetadata({
    title: product.name,
    description: product.description,
    path: `/products/${product.slug}`,
    site: "merch",
    image: product.images[0],
  });
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const inStock = product.variants.some((v) => v.stock > 0);

  return (
    <>
      <JsonLd data={itemPageJsonLd({ ...product, inStock })} />
      <div className="container-editorial pt-10">
        <Link href="/" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-muted hover:text-fg">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> All merch
        </Link>
      </div>

      <article className="container-editorial grid gap-12 pt-10 lg:grid-cols-12">
        <div className="grid gap-px border border-line bg-line lg:col-span-7">
          {product.images.map((src, i) => (
            <div key={src} className="relative aspect-[4/5] bg-surface">
              <Image src={src} alt={`${product.name}, view ${i + 1}`} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" priority={i === 0} />
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow">Tushara / Official merch</p>
            <h1 className="display mt-4 text-5xl md:text-6xl">{product.name}</h1>
            <p className="mt-6 font-mono text-xl">{formatPaise(product.pricePaise)}</p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Inclusive of GST</p>

            <p className="mt-8 border-t border-line pt-8 text-[15px] leading-7 text-muted">{product.description}</p>

            <div className="mt-8">
              <AddToCart
                product={{ slug: product.slug, name: product.name, image: product.images[0] ?? "", pricePaise: product.pricePaise }}
                variants={product.variants.map((v) => ({ id: v.id, size: v.size, stock: v.stock }))}
              />
            </div>

            <dl className="mt-10 border-t border-line font-mono text-[11px] uppercase tracking-[0.16em]">
              {[
                ["Production", "4-7 working days"],
                ["Delivery", "3-6 working days, India"],
                ["Shipping", "Free over Rs. 1,999"],
                ["Payment", "UPI / Cards / Net banking"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-line py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </article>
    </>
  );
}
