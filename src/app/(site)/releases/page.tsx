import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { CopyLyricsButton } from "@/components/music/copy-lyrics-button";
import { STREAMING_SERVICES } from "@/components/music/streaming-links";
import { JsonLd } from "@/components/seo/json-ld";
import { releases } from "@/content/releases";
import { buildMetadata, musicAlbumJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const metadata = buildMetadata({
  title: "Releases",
  description: "The complete Tushara discography with lyrics and the stories behind every track.",
  path: "/releases",
});

export default function ReleasesPage() {
  return (
    <>
      {releases.map((r) => (
        <JsonLd key={r.slug} data={musicAlbumJsonLd(r)} />
      ))}

      <section className="container-editorial pb-16 pt-24">
        <p className="eyebrow">Discography / {releases.length} releases</p>
        <h1 className="display mt-6 text-7xl md:text-9xl">Releases</h1>
      </section>

      {/* Discography matrix */}
      <section aria-label="Discography" className="container-editorial">
        <ul className="grid grid-cols-1 border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {releases.map((r) => (
            <li key={r.slug} className="flex flex-col border-b border-r border-line">
              <a href={`#${r.slug}`} className="group relative block aspect-square overflow-hidden bg-surface">
                <Image
                  src={r.artwork}
                  alt={`${r.title} artwork`}
                  fill
                  sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-cinematic group-hover:scale-[1.03]"
                />
              </a>
              <div className="flex flex-1 flex-col justify-between gap-6 p-5">
                <div>
                  <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    <span>{r.type}</span>
                    <time dateTime={r.releaseDate}>{new Date(r.releaseDate).getFullYear()}</time>
                  </div>
                  <h2 className="display mt-3 text-4xl">{r.title}</h2>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {r.genres.map((g) => (
                      <li key={g} className="border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
                <ul className="grid grid-cols-2 gap-px border border-line bg-line">
                  {STREAMING_SERVICES.slice(0, 4).map(({ key, label }) => (
                    <li key={key} className="bg-ink">
                      <a
                        href={r.links[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:bg-fg hover:text-ink"
                      >
                        {label}
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Per-release tracklists with lyrics and story notes */}
      {releases.map((r) => (
        <section key={r.slug} id={r.slug} aria-labelledby={`${r.slug}-title`} className="container-editorial scroll-mt-20 pt-24">
          <header className="mb-8 grid gap-4 border-b border-line pb-6 md:grid-cols-12">
            <h2 id={`${r.slug}-title`} className="display text-5xl md:col-span-8 md:text-6xl">
              {r.title}
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted md:col-span-4 md:self-end md:text-right">
              {r.type} / {formatDate(r.releaseDate, { dateStyle: "long" })} / {r.tracks.length} {r.tracks.length === 1 ? "track" : "tracks"}
            </p>
          </header>

          <Accordion>
            {r.tracks.map((t) => (
              <AccordionItem
                key={t.number}
                meta={t.duration}
                title={
                  <>
                    <span className="font-mono text-[11px] text-muted">{String(t.number).padStart(2, "0")}</span>
                    <span className="font-display text-3xl">{t.title}</span>
                  </>
                }
              >
                <div className="grid gap-10 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <div className="mb-4 flex items-center justify-between">
                      <p className="eyebrow">Lyrics</p>
                      <CopyLyricsButton title={t.title} lyrics={t.lyrics} />
                    </div>
                    <pre className="whitespace-pre-wrap font-display text-xl leading-9 text-fg">{t.lyrics}</pre>
                  </div>
                  <aside className="border-t border-line pt-6 md:col-span-5 md:col-start-8 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                    <p className="eyebrow mb-4">Track story</p>
                    <p className="text-[15px] leading-7 text-muted">{t.story}</p>
                  </aside>
                </div>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
    </>
  );
}
