import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MERCH_URL, primaryNav, SITE } from "@/lib/site";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header brand={SITE.name} items={primaryNav} externalLink={{ href: MERCH_URL, label: "Merch" }} />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer site="primary" />
    </>
  );
}
