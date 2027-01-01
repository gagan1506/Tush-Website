"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Instagram } from "lucide-react";
import { SITE } from "@/lib/site";

function SpotifyIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
    </svg>
  );
}

const socialIcons = [
  { href: SITE.socials.instagram, label: "Instagram", Icon: Instagram },
  // Uncomment once the YouTube channel is ready (and re-add Youtube to the lucide-react import):
  // { href: SITE.socials.youtube, label: "YouTube", Icon: Youtube },
  { href: SITE.socials.spotify, label: "Spotify", Icon: SpotifyIcon },
];

type TooltipState = {
  label: string;
  left: number;
  top: number;
};

export function FooterSocials() {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const activeElRef = useRef<HTMLAnchorElement | null>(null);

  const updatePosition = useCallback((el: HTMLAnchorElement | null, label: string) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const padding = 12;
    const estimatedWidth = Math.max(96, label.length * 9 + 24);
    const tooltipHeight = 30;
    const gap = 8;

    let left = rect.left + rect.width / 2 - estimatedWidth / 2;
    left = Math.max(padding, Math.min(left, window.innerWidth - estimatedWidth - padding));

    // Prefer below the button; if too close to the bottom edge, flip above.
    const fitsBelow = rect.bottom + gap + tooltipHeight <= window.innerHeight - padding;
    const top = fitsBelow ? rect.bottom + gap : Math.max(padding, rect.top - gap - tooltipHeight);

    setTooltip({ label, left, top });
  }, []);

  useEffect(() => {
    if (!tooltip || !activeElRef.current) return;
    const onScrollOrResize = () => {
      if (activeElRef.current) {
        updatePosition(activeElRef.current, tooltip.label);
      }
    };
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [tooltip, updatePosition]);

  return (
    <>
      <ul className="flex gap-2">
        {socialIcons.map(({ href, label, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              onMouseEnter={(e) => {
                activeElRef.current = e.currentTarget;
                updatePosition(e.currentTarget, label);
              }}
              onMouseLeave={() => {
                activeElRef.current = null;
                setTooltip(null);
              }}
              onFocus={(e) => {
                activeElRef.current = e.currentTarget;
                updatePosition(e.currentTarget, label);
              }}
              onBlur={() => {
                activeElRef.current = null;
                setTooltip(null);
              }}
              className="flex h-10 w-10 items-center justify-center border border-line text-muted transition-colors hover:border-fg hover:text-fg"
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </li>
        ))}
      </ul>

      {tooltip && (
        <div
          role="tooltip"
          style={{ left: `${tooltip.left}px`, top: `${tooltip.top}px` }}
          className="pointer-events-none fixed z-[9999] whitespace-nowrap border border-white/30 bg-black px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-white shadow-lg"
        >
          {tooltip.label}
        </div>
      )}
    </>
  );
}