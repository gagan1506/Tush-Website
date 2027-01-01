import Image from "next/image";
import { MemberGrid } from "@/components/about/member-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { members } from "@/content/members";
import { buildMetadata, musicGroupJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About",
  description: "The story of Tushara, a six-piece alternative rock band from Bengaluru, told in our own words.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={musicGroupJsonLd()} />

      <section className="container-editorial pb-16 pt-24">
        <p className="eyebrow">About / In our words</p>
        <h1 className="display mt-6 max-w-5xl text-6xl md:text-8xl lg:text-[9rem]">
          We are what happens when six people refuse to leave the room.
        </h1>
      </section>

      <figure className="relative h-[70vh] min-h-[420px] w-full border-y border-line">
        <Image
          src="/media/band-wide.webp"
          alt="Tushara performing on a dark stage, lit by a single white spotlight"
          fill
          sizes="100vw"
          className="object-cover grayscale"
          priority
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <figcaption className="container-editorial absolute inset-x-0 bottom-6 font-mono text-[11px] uppercase tracking-[0.24em] text-[#a1a1aa]">
          Live at the Humming Tree, Bengaluru / 2025
        </figcaption>
      </figure>

      <section aria-labelledby="story" className="container-editorial grid gap-12 py-24 lg:grid-cols-12">
        <h2 id="story" className="eyebrow lg:col-span-3">
          The story
        </h2>
        <div className="space-y-6 text-lg leading-8 text-muted lg:col-span-7">
          <p className="text-2xl leading-10 text-fg">
            We started in 2021 as two guitars in a rented room above a tyre shop in Jayanagar. Within a year we were six,
            and the room had not gotten any bigger.
          </p>
          <p>
            Tushara means frost: the thin layer that forms overnight and is gone by mid-morning. We liked the idea of
            music that feels that way, something you have to be awake early enough to catch. Our songs grow slowly. We
            write them together, in the same room, usually long after we should have gone home.
          </p>
          <p>
            We grew up on very different records. Between us there is Carnatic training, jazz school, a lot of
            nineties shoegaze, film scores, and one shared, unshakeable love for bands that play too loud. We do not
            try to reconcile those things. We let them argue, and the arguing becomes the song.
          </p>
          <p>
            Our debut EP <em>Monolith</em> was recorded in a single night. Our first album, <em>Salt &amp; Static</em>,
            took two years and three studios. Our newest single, <em>Afterglow</em>, was recorded live, all six of us
            facing each other with no click track, because that is the only way we have ever really sounded like us.
          </p>
          <p>
            We play every show like it might be the last time the six of us share a stage. So far, it never has been.
          </p>
        </div>
      </section>

      <section aria-labelledby="members" className="container-editorial pb-24">
        <div className="mb-10 flex items-baseline justify-between border-b border-line pb-6">
          <h2 id="members" className="display text-5xl md:text-6xl">
            The six
          </h2>
          <p className="eyebrow hidden sm:block">Hover or tap a card</p>
        </div>
        <MemberGrid members={members} />
      </section>
    </>
  );
}
