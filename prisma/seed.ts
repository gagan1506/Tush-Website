import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SIZES = ["S", "M", "L", "XL", "XXL"] as const;

const products = [
  {
    slug: "afterglow-tour-tee",
    name: "Afterglow Tour Tee",
    description:
      "Heavyweight 240 GSM combed cotton. Front: monochrome Afterglow artwork. Back: 2026 tour dates in condensed serif. Printed to order.",
    pricePaise: 149900,
    images: ["/media/merch/afterglow-tee-front.webp", "/media/merch/afterglow-tee-back.webp"],
    sizes: SIZES,
    stock: 40,
  },
  {
    slug: "salt-and-static-hoodie",
    name: "Salt & Static Hoodie",
    description:
      "Brushed-fleece pullover in carbon black with tonal embroidered wordmark at the chest and a sleeve print of the Salt & Static tracklist.",
    pricePaise: 289900,
    images: ["/media/merch/salt-static-hoodie.webp"],
    sizes: SIZES,
    stock: 25,
  },
  {
    slug: "monolith-longsleeve",
    name: "Monolith Longsleeve",
    description:
      "Long sleeve in washed charcoal. Large-format geometric Monolith print across the back, cuff hit on the left wrist.",
    pricePaise: 179900,
    images: ["/media/merch/monolith-longsleeve.webp"],
    sizes: SIZES,
    stock: 30,
  },
  {
    slug: "wordmark-tote",
    name: "Wordmark Tote",
    description: "12 oz natural canvas tote with the Tushara wordmark screen printed in black.",
    pricePaise: 69900,
    images: ["/media/merch/wordmark-tote.webp"],
    sizes: ["ONE SIZE"] as const,
    stock: 60,
  },
];

async function main() {
  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: { name: p.name, description: p.description, pricePaise: p.pricePaise, images: p.images },
      create: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        pricePaise: p.pricePaise,
        images: p.images,
      },
    });

    for (const size of p.sizes) {
      const sku = `${p.slug}-${size}`.toUpperCase().replace(/\s+/g, "-");
      await prisma.productVariant.upsert({
        where: { sku },
        update: {},
        create: { productId: product.id, size, sku, stock: p.stock },
      });
    }
  }
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
