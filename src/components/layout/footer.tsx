import Link from "next/link";
import { MERCH_URL, PRIMARY_URL, SITE } from "@/lib/site";
import { FooterSocials } from "@/components/layout/footer-socials";

export function CopyrightYear() {
  return <>&copy; {new Date().getFullYear()} Tushara. All Rights Reserved.</>;
}

export function Footer({ site = "primary" }: { site?: "primary" | "merch" }) {
  // Helper for links pointing to sections/pages on the primary domain
  const primarySection = (hash: string) => (site === "merch" ? `${PRIMARY_URL}/${hash}` : hash);

  return (
    <footer className="mt-32 border-t border-line">
      <div className="container-editorial grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="display text-6xl md:text-7xl">{SITE.name}</p>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted">{SITE.tagline}</p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 md:col-span-4">
          <div>
            <p className="eyebrow mb-4">Explore</p>
            <ul className="space-y-2 text-sm">
              <li>
                <a className="text-muted hover:text-fg transition-colors" href={primarySection("#releases")}>
                  Releases
                </a>
              </li>
              <li>
                <a className="text-muted hover:text-fg transition-colors" href={primarySection("#about")}>
                  About
                </a>
              </li>
              <li>
                <a className="text-muted hover:text-fg transition-colors" href={MERCH_URL}>
                  Merch
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4">Info</p>
            <ul className="space-y-2 text-sm">
              <li>
                <a className="text-muted hover:text-fg transition-colors" href={primarySection("#faq")}>
                  FAQ
                </a>
              </li>
              <li>
                <Link className="text-muted hover:text-fg transition-colors" href="/privacy">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link className="text-muted hover:text-fg transition-colors" href="/terms">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        <div className="md:col-span-3">
          <p className="eyebrow mb-4">Follow</p>
          <FooterSocials />
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-editorial flex flex-col gap-2 py-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted sm:flex-row sm:justify-between">
          <p><CopyrightYear /></p>
          <p>Hyderabad, India</p>
        </div>
      </div>
    </footer>
  );
}