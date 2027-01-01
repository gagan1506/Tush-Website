"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Release } from "@/content/releases";

const platformLabels: Record<string, string> = {
  spotify: "Spotify",
  appleMusic: "Apple Music",
  youtubeMusic: "YouTube Music",
  amazonMusic: "Amazon Music",
  bandcamp: "Bandcamp",
};

export function ReleaseAccordion({ release }: { release: Release }) {
  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Automatically close the release details if it scrolls out of the viewport
        if (!entry.isIntersecting) {
          setExpanded(false);
        }
      },
      {
        threshold: 0, // Triggers as soon as any part of the release goes out of view
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleToggle = () => {
    const nextState = !expanded;
    setExpanded(nextState);

    if (nextState) {
      // Small delay to allow the accordion to start expanding before scrolling
      setTimeout(() => {
        if (containerRef.current) {
          const elementRect = containerRef.current.getBoundingClientRect();
          const absoluteElementTop = elementRect.top + window.pageYOffset;
          // Offset by 80px to account for the sticky header height
          const headerOffset = 80;
          
          window.scrollTo({
            top: absoluteElementTop - headerOffset,
            behavior: "smooth"
          });
        }
      }, 150);
    }
  };

  return (
    <div ref={containerRef} className="border border-line mb-8 transition-colors overflow-hidden">
      {/* Header / Clickable Card Header */}
      <button
        type="button"
        onClick={handleToggle}
        className="w-full p-8 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center text-left hover:bg-white/[0.02] transition-colors"
      >
        <div>
          <p className="eyebrow">{release.type} / {release.releaseDate}</p>
          <h3 className="display text-4xl md:text-5xl mt-2">{release.title}</h3>
          <div className="flex flex-wrap gap-2 mt-4">
            {release.genres.map((g) => (
              <span key={g} className="border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">
                {g}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 md:mt-0 flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted">
          <span>{expanded ? "Hide Details" : "View Track & Lyrics"}</span>
          <ChevronDown className={`h-4 w-4 transition-transform duration-500 ease-in-out ${expanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      {/* Smoothly Animated Content Panel */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-line bg-black/20 overflow-hidden"
          >
            <div className="p-8 md:p-10 space-y-8">
              {release.tracks.map((track) => (
                <div key={track.title} className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-line/50 pb-8 last:border-0 last:pb-0">
                  {/* Track Info */}
                  <div className="lg:col-span-3">
                    <p className="font-mono text-xs text-muted">Track {track.number}</p>
                    <h4 className="display text-2xl mt-1">{track.title}</h4>
                    <p className="font-mono text-xs text-muted mt-1">{track.duration}</p>
                  </div>

                  {/* Lyrics */}
                  <div className="lg:col-span-5">
                    <p className="font-mono text-xs uppercase tracking-widest text-muted mb-3">Lyrics</p>
                    <pre className="whitespace-pre-wrap font-sans text-sm text-muted leading-relaxed">{track.lyrics}</pre>
                  </div>

                  {/* Liner Notes & Streaming Links */}
                  <div className="lg:col-span-4 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-widest text-muted mb-3">Liner Notes</p>
                      <p className="text-sm text-muted leading-relaxed">{track.story}</p>
                    </div>

                    {/* Streaming Links Bar */}
                    <div className="mt-8 pt-6 border-t border-line/40">
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted mb-4">Listen / Stream</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(release.links).map(([platform, url]) => (
                          <a
                            key={platform}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted hover:text-fg hover:border-fg transition-colors"
                          >
                            {platformLabels[platform] || platform}
                            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}