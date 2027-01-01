"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string };

type Props = {
  brand: string;
  items: readonly NavItem[];
  externalLink?: { href: string; label: string };
  actions?: React.ReactNode;
};

/**
 * Sticky header with anchor link support and a keyboard "Skip to main content" link.
 */
export function Header({ brand, items, externalLink, actions }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const close = useCallback(() => setOpen(false), []);

  const isHomePage = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 100) {
        setActiveHash("");
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!isHomePage) {
      return () => window.removeEventListener("scroll", onScroll);
    }

    const sectionIds = items
      .map((item) => item.href.replace("/#", "").replace("#", ""))
      .filter(Boolean);

    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (!element) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && window.scrollY >= 100) {
              setActiveHash(`#${id}`);
            }
          });
        },
        {
          rootMargin: "-20% 0px -60% 0px",
          threshold: 0,
        }
      );

      observer.observe(element);
      observers.push(observer);
    });

    if (window.location.hash && window.scrollY >= 100) {
      setActiveHash(window.location.hash);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      observers.forEach((obs) => obs.disconnect());
    };
  }, [items, isHomePage]);

  const handleHomeClick = (e: React.MouseEvent) => {
    if (isHomePage) {
      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      document.getElementById("main-content")?.focus({ preventScroll: true });
      setActiveHash("");
      window.history.pushState(null, "", "/");
    }
    // If not on homepage, let default Next.js Link navigation proceed to "/"
  };

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[80] -translate-y-24 border border-fg bg-ink px-4 py-3 font-mono text-[11px] uppercase tracking-[0.24em] text-fg transition-transform focus:translate-y-0"
      >
        Skip to main content
      </a>

      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-colors duration-500",
          scrolled ? "border-line bg-ink" : "border-transparent bg-ink/0"
        )}
      >
        <div className="container-editorial flex h-16 items-center justify-between gap-6">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="inline-flex shrink-0 items-center gap-2.5"
            aria-label={`${brand} home`}
          >
            <img
              src="/media/logo.svg"
              alt=""
              aria-hidden="true"
              className="h-9 w-auto sm:h-10"
            />
            <span className="font-display text-xl tracking-tight sm:text-2xl">
              {brand}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center">
              {items.map((item) => {
                const isAnchor = item.href.startsWith("#") || item.href.startsWith("/#");
                const anchorHash = item.href.replace("/", "");
                const isHomeItem = item.href === "/" || anchorHash === "#home" || anchorHash === "#";

                const active = isAnchor
                  ? isHomeItem
                    ? isHomePage && !activeHash
                    : isHomePage && activeHash === anchorHash
                  : item.href === "/"
                    ? isHomePage && !activeHash
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    {isAnchor ? (
                      <a
                        href={item.href}
                        onClick={(e) => {
                          if (isHomeItem) {
                            handleHomeClick(e);
                          } else if (isHomePage) {
                            // Only prevent default & smooth scroll if already on the homepage
                            e.preventDefault();
                            setActiveHash(anchorHash);
                            const sectionId = anchorHash.replace("#", "");
                            const element = document.getElementById(sectionId);
                            if (element) {
                              const headerOffset = 80;
                              const elementPosition = element.getBoundingClientRect().top;
                              const offsetPosition =
                                elementPosition + window.pageYOffset - headerOffset;
                              const reduce = window.matchMedia(
                                "(prefers-reduced-motion: reduce)"
                              ).matches;
                              window.scrollTo({
                                top: offsetPosition,
                                behavior: reduce ? "auto" : "smooth",
                              });
                            }
                          }
                          // If on a subpage (e.g., /privacy), standard anchor behavior allows navigating to /#section
                        }}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative px-4 py-2 font-mono text-[11px] uppercase tracking-[0.24em] transition-colors",
                          active ? "text-fg" : "text-muted hover:text-fg"
                        )}
                      >
                        {item.label}
                        {active && (
                          <span
                            aria-hidden
                            className="absolute inset-x-4 -bottom-[1px] h-px bg-fg"
                          />
                        )}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={(e) => {
                          if (isHomeItem) {
                            handleHomeClick(e);
                          }
                        }}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative px-4 py-2 font-mono text-[11px] uppercase tracking-[0.24em] transition-colors",
                          active ? "text-fg" : "text-muted hover:text-fg"
                        )}
                      >
                        {item.label}
                        {active && (
                          <span
                            aria-hidden
                            className="absolute inset-x-4 -bottom-[1px] h-px bg-fg"
                          />
                        )}
                      </Link>
                    )}
                  </li>
                );
              })}
              {externalLink && (
                <li>
                  <a
                    href={externalLink.href}
                    className="ml-2 inline-flex items-center gap-2 border border-line px-4 py-2 font-mono text-[11px] uppercase tracking-[0.24em] text-fg transition-colors hover:border-fg"
                  >
                    {externalLink.label}
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </a>
                </li>
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {actions}
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center border border-line lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={open}
        onClose={close}
        items={items}
        pathname={pathname}
        externalLink={externalLink}
      />
    </>
  );
}