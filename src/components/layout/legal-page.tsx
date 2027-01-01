import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="container-editorial grid gap-12 pb-24 pt-24 lg:grid-cols-12">
      <header className="lg:col-span-4">
        <p className="eyebrow">Legal</p>
        <h1 className="display mt-6 text-6xl md:text-7xl">{title}</h1>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          Last updated <time dateTime={updated}>{updated}</time>
        </p>
      </header>
      <div className="prose-editorial lg:col-span-7 lg:col-start-6">{children}</div>
    </article>
  );
}
