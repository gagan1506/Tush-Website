"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { NavItem } from "@/components/layout/header";

type Props = {
  open: boolean;
  onClose: () => void;
  items: readonly NavItem[];
  pathname: string;
  externalLink?: { href: string; label: string };
};

/** Full-screen minimalist grid overlay navigation for small screens. */
export function MobileMenu({ open, onClose, items, pathname, externalLink }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[60] flex flex-col bg-ink lg:hidden"
        >
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <span className="eyebrow">Menu</span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center border border-line"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <nav className="grid flex-1 grid-cols-2 border-line">
            {items.map((item, i) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.4 }}
                  className="border-b border-r border-line [&:nth-child(2n)]:border-r-0"
                >
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className="flex h-full min-h-[22vh] flex-col justify-between p-5"
                  >
                    <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span className={`display text-4xl ${active ? "text-fg" : "text-muted"}`}>{item.label}</span>
                  </Link>
                </motion.div>
              );
            })}
            {externalLink && (
              <div className="col-span-2 border-b border-line">
                <a href={externalLink.href} className="flex items-center justify-between p-5">
                  <span className="eyebrow">{externalLink.label}</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </a>
              </div>
            )}
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
