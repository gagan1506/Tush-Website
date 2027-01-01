"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyLyricsButton({ title, lyrics }: { title: string; lyrics: string }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${title} / Tushara\n\n${lyrics}`);
      setState("copied");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 border border-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted transition-colors hover:border-fg hover:text-fg"
    >
      {state === "copied" ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "error" ? "Copy failed" : "Copy lyrics"}</span>
    </button>
  );
}
