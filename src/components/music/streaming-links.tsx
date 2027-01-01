import { ArrowUpRight } from "lucide-react";
import type { StreamingLinks as Links } from "@/content/releases";
import { cn } from "@/lib/utils";

export const STREAMING_SERVICES: { key: keyof Links; label: string }[] = [
  { key: "spotify", label: "Spotify" },
  { key: "appleMusic", label: "Apple Music" },
  { key: "youtubeMusic", label: "YouTube Music" },
  { key: "amazonMusic", label: "Amazon Music" },
];

/** Smart-link list: one row per service, ruled editorial style. */
export function StreamingLinks({ links, className, compact }: { links: Links; className?: string; compact?: boolean }) {
  return (
    <ul className={cn("border-t border-line", className)}>
      {STREAMING_SERVICES.map(({ key, label }, i) => (
        <li key={key} className="border-b border-line">
          <a
            href={links[key]}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "group flex items-center justify-between gap-4 transition-colors hover:bg-fg hover:text-ink",
              compact ? "px-3 py-3" : "px-4 py-4",
            )}
          >
            <span className="flex items-baseline gap-4">
              <span className="font-mono text-[11px] text-muted group-hover:text-ink">{String(i + 1).padStart(2, "0")}</span>
              <span className={compact ? "text-sm" : "font-display text-2xl"}>{label}</span>
            </span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
          </a>
        </li>
      ))}
    </ul>
  );
}
