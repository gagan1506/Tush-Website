import "server-only";
import { prisma } from "@/lib/db";

/** Public catalogue reads (Product / ProductVariant are not RLS-restricted). */
export function listProducts() {
  return prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
    include: { variants: { orderBy: { sku: "asc" } } },
  });
}

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "ONE SIZE"];

export async function getProduct(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, active: true },
    include: { variants: true },
  });
  if (!product) return null;
  product.variants.sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size));
  return product;
}

export function listInventory() {
  return prisma.productVariant.findMany({
    orderBy: [{ product: { name: "asc" } }, { sku: "asc" }],
    include: { product: { select: { name: true, slug: true } } },
  });
}
