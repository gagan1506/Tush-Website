import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { PRIMARY_URL, SITE } from "@/lib/site";
import "./globals.css";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(PRIMARY_URL),
  title: { default: `${SITE.name} / ${SITE.tagline}`, template: `%s / ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
  ],
  colorScheme: "dark light",
};

/**
 * Runs before first paint to apply the persisted theme (default: dark),
 * avoiding a flash of the wrong palette. Nonce-tagged for the strict CSP.
 */
const themeScript = `(function(){try{var t=localStorage.getItem('tushara-theme');var c=t==='light'?'light':'dark';var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(c);}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" className={`dark ${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ScrollProgress />
        {children}
        <ScrollToTop />
      </body>
    </html>
  );
}