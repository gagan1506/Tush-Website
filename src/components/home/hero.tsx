"use client";

import { motion } from "framer-motion";
import { ArrowDown, Play } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StreamingModal } from "@/components/music/streaming-modal";
import type { Release } from "@/content/releases";

/**
 * Full-bleed looping hero video. The poster image is the visual fallback for
 * slow networks, reduced-data mode and browsers that block autoplay.
 */
export function Hero({ release }: { release: Release }) {
  const [open, setOpen] = useState(false);

  return (
    <section aria-label="Introduction" className="relative -mt-16 flex min-h-[100svh] items-end overflow-hidden border-b border-line">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster="/media/hero-poster.webp"
        aria-hidden
      >
        <source src="/media/hero.webm" type="video/webm" />
        <source src="/media/hero.mp4" type="video/mp4" />
      </video>

      {/* Neutral black overlay gradient for legibility */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
      <div aria-hidden className="grain absolute inset-0" />

      <div className="container-editorial relative z-10 pb-16 pt-40 text-[#f4f4f5]">
        <motion.p
          className="font-mono text-[11px] uppercase tracking-editorial text-[#a1a1aa]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          New single / {release.title} / Out now
        </motion.p>

        <h1 className="display mt-6 text-[19vw] leading-[0.82] sm:text-[15vw] lg:text-[12rem]">
          <motion.span
            className="block"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            Tushara
          </motion.span>
        </h1>

        <motion.div
          className="mt-10 grid gap-8 border-t border-white/20 pt-8 md:grid-cols-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <p className="max-w-md text-base leading-7 text-[#d4d4d8] md:col-span-6">
            Six people from Hyderabad making slow-burning, cinematic rock about distance, weather and the people who stay.
          </p>
          <div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end">
            <Button
              size="lg"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              className="border-[#f4f4f5] bg-[#f4f4f5] text-[#09090b] hover:bg-transparent hover:text-[#f4f4f5]"
            >
              <Play className="h-4 w-4" strokeWidth={1.5} />
              Listen now
            </Button>
            <a
              href="#latest"
              className="inline-flex h-14 items-center gap-3 border border-white/30 px-8 font-mono text-[11px] uppercase tracking-[0.24em] transition-colors hover:border-white"
            >
              Latest release
              <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>
        </motion.div>
      </div>

      <StreamingModal open={open} onClose={() => setOpen(false)} release={release} />
    </section>
  );
}
