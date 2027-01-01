import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { MERCH_DOMAIN, merchUrl, primaryUrl } from "@/lib/site";
import { releases } from "@/content/releases";

export const dynamic = "force-dynamic";

/**
 * Dynamic sitemap.xml. Each host serves its own sitemap so every URL is on
 * the same host as the sitemap (a requirement for search engines).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get("host")?.toLowerCase();
  const now = new Date();

  if (host === MERCH_DOMAIN.toLowerCase()) {
    const products = await prisma.product
      .findMany({ where: { active: true }, select: { slug: true, updatedAt: true } })
      .catch(() => []);
    return [
      { url: merchUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
      ...products.map((p) => ({
        url: merchUrl(`/products/${p.slug}`),
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  }

  const latest = releases[0] ? new Date(releases[0].releaseDate) : now;
  return [
    { url: primaryUrl("/"), lastModified: latest, changeFrequency: "weekly", priority: 1 },
    { url: primaryUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: primaryUrl("/releases"), lastModified: latest, changeFrequency: "monthly", priority: 0.9 },
    { url: primaryUrl("/contact"), lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: primaryUrl("/faq"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: primaryUrl("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: primaryUrl("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
