import type { Metadata } from "next";
import { merchUrl, primaryUrl, SITE } from "@/lib/site";
import type { Release } from "@/content/releases";
import { members } from "@/content/members";

type MetaInput = {
  title: string;
  description?: string;
  path: string;
  site?: "primary" | "merch";
  image?: string;
  noIndex?: boolean;
};

/** Canonical-tag + Open Graph generator used by every page. */
export function buildMetadata({ title, description = SITE.description, path, site = "primary", image, noIndex }: MetaInput): Metadata {
  const canonical = site === "merch" ? merchUrl(path) : primaryUrl(path);
  const ogImage = image ?? "/media/og-default.webp";
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} / ${SITE.name}`,
      description,
      url: canonical,
      siteName: SITE.name,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630 }],
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title: `${title} / ${SITE.name}`, description, images: [ogImage] },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export function musicGroupJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: SITE.name,
    url: primaryUrl("/"),
    description: SITE.description,
    genre: ["Alternative Rock", "Post-Rock", "Shoegaze"],
    foundingLocation: { "@type": "Place", name: "Bengaluru, India" },
    sameAs: Object.values(SITE.socials),
    member: members.map((m) => ({
      "@type": "OrganizationRole",
      roleName: m.role,
      member: { "@type": "Person", name: m.name },
    })),
  };
}

export function musicAlbumJsonLd(release: Release) {
  return {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    name: release.title,
    url: primaryUrl(`/releases#${release.slug}`),
    image: primaryUrl(release.artwork),
    datePublished: release.releaseDate,
    genre: release.genres,
    albumReleaseType:
      release.type === "Album"
        ? "https://schema.org/AlbumRelease"
        : release.type === "EP"
          ? "https://schema.org/EPRelease"
          : "https://schema.org/SingleRelease",
    byArtist: { "@type": "MusicGroup", name: SITE.name, url: primaryUrl("/") },
    numTracks: release.tracks.length,
    track: release.tracks.map((t) => ({ "@type": "MusicRecording", name: t.title, position: t.number })),
  };
}

export function itemPageJsonLd(product: { slug: string; name: string; description: string; pricePaise: number; images: string[]; inStock: boolean }) {
  const url = merchUrl(`/products/${product.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    url,
    name: product.name,
    mainEntity: {
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: product.images.map((i) => merchUrl(i)),
      brand: { "@type": "Brand", name: SITE.name },
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "INR",
        price: (product.pricePaise / 100).toFixed(2),
        availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    },
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.question,
      acceptedAnswer: { "@type": "Answer", text: i.answer },
    })),
  };
}
