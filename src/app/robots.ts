import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { MERCH_DOMAIN, merchUrl, primaryUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Dynamic robots.txt, specific to the requesting host. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host")?.toLowerCase();
  const isMerch = host === MERCH_DOMAIN.toLowerCase();

  if (isMerch) {
    return {
      rules: [
        {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/checkout", "/cart", "/orders", "/login", "/continue", "/api/"],
        },
      ],
      sitemap: merchUrl("/sitemap.xml"),
      host: merchUrl("/"),
    };
  }

  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: primaryUrl("/sitemap.xml"),
    host: primaryUrl("/"),
  };
}
