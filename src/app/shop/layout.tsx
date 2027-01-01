import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { auth } from "@/auth";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartProvider } from "@/components/shop/cart-provider";
import { CartButton } from "@/components/shop/cart-button";
import { MerchTermsGate } from "@/components/shop/MerchTermsGate";
import { signOutAction } from "@/app/shop/actions";
import { MERCH_URL, merchNav, PRIMARY_URL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(MERCH_URL),
  title: { default: `Merch / ${SITE.name}`, template: `%s / ${SITE.name} Merch` },
};

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const user = session?.user;
  const nav = user?.role === "ADMIN" ? [...merchNav, { href: "/admin", label: "Admin" }] : merchNav;

  return (
    <CartProvider>
      <MerchTermsGate>
        <Header
          brand={`${SITE.name} / Merch`}
          items={nav}
          externalLink={{ href: PRIMARY_URL, label: "Band site" }}
          actions={
            <>
              <CartButton />
              {user ? (
                <form action={signOutAction}>
                  <button
                    type="submit"
                    aria-label={`Sign out ${user.email ?? ""}`}
                    title="Sign out"
                    className="hidden h-10 w-10 items-center justify-center border border-line text-muted transition-colors hover:border-fg hover:text-fg sm:inline-flex"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </form>
              ) : (
                <Link
                  href="/login"
                  aria-label="Sign in"
                  className="hidden h-10 w-10 items-center justify-center border border-line text-muted transition-colors hover:border-fg hover:text-fg sm:inline-flex"
                >
                  <User className="h-4 w-4" strokeWidth={1.5} />
                </Link>
              )}
            </>
          }
        />
        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <Footer site="merch" />
      </MerchTermsGate>
    </CartProvider>
  );
}