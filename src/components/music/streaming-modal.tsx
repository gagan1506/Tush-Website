"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { StreamingLinks } from "@/components/music/streaming-links";
import type { Release } from "@/content/releases";

type Props = { open: boolean; onClose: () => void; release: Release };

/** "Listen Now" smart-link overlay. Escape / backdrop closes; focus is trapped. */
export function StreamingModal({ open, onClose, release }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("button, a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      returnFocus.current?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/85 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="listen-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-[90%] max-w-2xl border border-line bg-ink sm:w-full"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5 sm:py-4">
              <p className="eyebrow">Listen now</p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close streaming links"
                className="flex h-8 w-8 items-center justify-center border border-line hover:border-fg sm:h-9 sm:w-9"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="grid sm:grid-cols-[280px_1fr] sm:items-stretch">
              <div className="relative aspect-square w-full border-b border-line sm:border-b-0 sm:border-r">
                <Image
                  src={release.artwork}
                  alt={`${release.title} artwork`}
                  fill
                  sizes="(min-width: 640px) 280px, 75vw"
                  className="object-contain sm:object-cover"
                />
              </div>
              <div className="flex flex-col justify-between">
                <div className="px-4 py-3 sm:px-5 sm:py-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted sm:text-[11px]">
                    {release.type} / {new Date(release.releaseDate).getFullYear()}
                  </p>
                  <h2 id="listen-title" className="display mt-1 text-2xl sm:mt-2 sm:text-4xl">
                    {release.title}
                  </h2>
                </div>
                <StreamingLinks links={release.links} compact />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}