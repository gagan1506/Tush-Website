"use client";

import Image from "next/image";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { useState } from "react";
import type { Member } from "@/content/members";
import { cn } from "@/lib/utils";

/**
 * 6-member spotlight grid.
 * Desktop: hovering or focusing a card reveals bio, gear and socials.
 * Touch:   tapping the card toggles the same panel (aria-expanded).
 */
export function MemberGrid({ members }: { members: Member[] }) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <ul className="grid grid-cols-1 border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
      {members.map((m, i) => {
        const open = active === m.slug;
        const panelId = `member-${m.slug}`;
        return (
          <li key={m.slug} className="group relative border-b border-r border-line">
            <div className="relative aspect-[4/5] overflow-hidden bg-surface">
              <Image
                src={m.image}
                alt={`Portrait of ${m.name}, ${m.role}`}
                fill
                sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                className={cn(
                  "object-cover grayscale transition-[transform,filter] duration-700 ease-cinematic",
                  "group-hover:scale-[1.03] group-hover:grayscale-0",
                  open && "scale-[1.03] grayscale-0",
                )}
              />

              {/* Reveal panel */}
              <div
                id={panelId}
                className={cn(
                  "absolute inset-0 flex flex-col justify-end bg-black/85 p-6 text-[#f4f4f5] transition-opacity duration-500 ease-cinematic",
                  "opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100",
                  open && "opacity-100",
                )}
              >
                <p className="text-sm leading-6 text-[#d4d4d8]">{m.bio}</p>
                <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.24em] text-[#a1a1aa]">Gear</p>
                <ul className="mt-2 space-y-1 border-l border-white/20 pl-3 text-xs text-[#d4d4d8]">
                  {m.gear.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {m.socials.map((s) => (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={open ? 0 : undefined}
                        className="inline-flex items-center gap-1 border border-white/30 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] hover:border-white"
                      >
                        {s.label}
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setActive(open ? null : m.slug)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left"
            >
              <span>
                <span className="block font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="display mt-1 block text-4xl">{m.name}</span>
                <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{m.role}</span>
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-line">
                {open ? <Minus className="h-4 w-4" strokeWidth={1.5} /> : <Plus className="h-4 w-4" strokeWidth={1.5} />}
                <span className="sr-only">{open ? "Hide" : "Show"} details for {m.name}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
