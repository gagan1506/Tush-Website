/**
 * Central domain configuration. Every absolute URL in the app (canonical tags,
 * sitemap, OAuth/PhonePe callbacks, emails) is derived from these values,
 * which come from the [YOUR_PRIMARY_DOMAIN] / [YOUR_MERCH_SUBDOMAIN]
 * placeholders in .env.
 *
 * NEXT_PUBLIC_* values are inlined at build time (Docker build args).
 */
const protocol = process.env.NEXT_PUBLIC_PROTOCOL === "http" ? "http" : "https";

export const PRIMARY_DOMAIN = process.env.NEXT_PUBLIC_PRIMARY_DOMAIN || "[YOUR_PRIMARY_DOMAIN]";
export const MERCH_DOMAIN = process.env.NEXT_PUBLIC_MERCH_DOMAIN || "[YOUR_MERCH_SUBDOMAIN]";

export const PRIMARY_URL = `${protocol}://${PRIMARY_DOMAIN}`;
export const MERCH_URL = `${protocol}://${MERCH_DOMAIN}`;

export const SITE = {
  name: "Tushara",
  tagline: "",
  description:
    "Tushara is a six-piece progressive rock/metal act, drawing on influences from various big names in the prog scene like Porcupine Tree, Dream Theater, Opeth and more.",
  socials: {
    instagram: "https://www.instagram.com/tusharahq/",
    youtube: "https://youtube.com/@tusharaband",
    spotify: "https://open.spotify.com/artist/60BVvuYfqgIdWObv2V1nE?si=sfyG1bmpTrOAVWdjDhdzAg",
  },
} as const;

export const primaryNav = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#releases", label: "Releases" },
  { href: "/#contact", label: "Contact" },
  { href: "/#faq", label: "FAQ" },
] as const;

export const merchNav = [
  { href: "/", label: "Shop" },
  { href: "/orders", label: "My Orders" },
  { href: "/cart", label: "Cart" },
] as const;

/** Absolute URL on the primary domain. */
export const primaryUrl = (path = "/") => new URL(path, PRIMARY_URL).toString();
/** Absolute URL on the merch subdomain. */
export const merchUrl = (path = "/") => new URL(path, MERCH_URL).toString();