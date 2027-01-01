import Image from "next/image";
import { AudioPreview } from "@/components/music/audio-preview";
import { StreamingLinks } from "@/components/music/streaming-links";
import type { Release } from "@/content/releases";
import { formatDate } from "@/lib/utils";

/** Editorial highlight of the newest release. */
export function LatestSingle({ release }: { release: Release }) {
  const date = new Date(release.releaseDate);
  const track = release.tracks[0];

  return (
    <section id="latest" aria-labelledby="latest-title" className="scroll-mt-20 border-b border-line">
      <div className="container-editorial grid gap-0 py-24 lg:grid-cols-12">
        <header className="mb-12 flex items-baseline justify-between border-b border-line pb-6 lg:col-span-12">
          <p className="eyebrow">01 / Latest {release.type.toLowerCase()}</p>
          <p className="eyebrow">{release.genres.join(" / ")}</p>
        </header>

        {/* Artwork grid: hero artwork only */}
        <div className="border border-line bg-line lg:col-span-6">
          <div className="relative aspect-square bg-ink">
            <Image src={release.artwork} alt={`${release.title} cover artwork`} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" priority={false} />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-12 pt-10 lg:col-span-5 lg:col-start-8 lg:pt-0">
          <div>
            <h2 id="latest-title" className="display text-7xl md:text-8xl">
              {release.title}
            </h2>

            <dl className="mt-10 grid grid-cols-3 border-y border-line font-mono text-[11px] uppercase tracking-[0.2em]">
              <div className="border-r border-line p-4">
                <dt className="text-muted">Released</dt>
                <dd className="mt-2 text-fg">
                  <time dateTime={release.releaseDate}>{formatDate(date, { day: "2-digit", month: "short", year: "numeric" })}</time>
                </dd>
              </div>
              <div className="border-r border-line p-4">
                <dt className="text-muted">Format</dt>
                <dd className="mt-2 text-fg">{release.type}</dd>
              </div>
              <div className="p-4">
                <dt className="text-muted">Runtime</dt>
                <dd className="mt-2 text-fg">{track?.duration ?? "-"}</dd>
              </div>
            </dl>

            {track && <p className="mt-8 text-[15px] leading-7 text-muted">{track.story}</p>}
          </div>

          <div className="space-y-8">
            {release.previewAudio && <AudioPreview src={release.previewAudio} title={release.title} />}
            <StreamingLinks links={release.links} />
          </div>
        </div>
      </div>
    </section>
  );
}