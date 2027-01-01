import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { LatestSingle } from "@/components/home/latest-single";
import { ReleaseAccordion } from "@/components/home/release-accordion";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonClass } from "@/components/ui/button";
import { latestRelease, releases } from "@/content/releases";
import { buildMetadata, musicGroupJsonLd } from "@/lib/seo";
import { MERCH_URL, SITE } from "@/lib/site";

export const metadata = buildMetadata({ title: `${SITE.name} / ${SITE.tagline}`, path: "/" });

type BandMember = {
  name: string;
  role: string;
  number: string;
  bio: string;
  image?: string;
  caption?: string;
};

const bandMembers: BandMember[] = [
  { 
    name: "Sharan",
    role: "Guitar",
    number: "01",
    bio: "Thugging it out.",
    image: "/media/Photo_Sharan.jpg",
  },
  { 
    name: "Mihir",
    role: "Guitar",
    number: "02",
    bio: "What does he do?",
    image: "/media/Photo_Mihir.jpg",
  },
  {
    name: "Abhyas",
    role: "Bass Guitar",
    number: "03",
    bio: "Holding down the fort ✌️",
    image: "/media/Photo_Abhyas.jpg",
  },
  { 
    name: "Shreyas",
    role: "Keyboard",
    number: "04",
    bio: "Suspended but never resolved.",
    image: "/media/Photo_Shreyas.jpg",
  },
  { 
    name: "Arjun",
    role: "Vocals",
    number: "05",
    bio: "Harmonic structures and analog pads.",
    image: "/media/Photo_Arjun.jpg",
  },
  {
    name: "Kaza",
    role: "Drums",
    number: "06",
    bio: "Usually slacking off.",
    image: "/media/Photo_Kaza.jpg",
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={musicGroupJsonLd()} />
      <Hero release={latestRelease} />
      <LatestSingle release={latestRelease} />

      {/* Explore Grid */}
      <section aria-label="Explore" className="container-editorial grid border-b border-line md:grid-cols-2">
        {[
          { n: "02", title: "The band", body: "", href: "#about" },
          { n: "03", title: "Discography", body: "Lyrics, liner notes and the stories behind every track.", href: "#releases" },
        ].map((c, i) => (
          <a
            key={c.href}
            href={c.href}
            className={`group flex min-h-[280px] flex-col justify-between border-line py-10 md:px-8 ${i === 0 ? "border-b md:border-b-0 md:border-r md:pl-0" : ""}`}
          >
            <p className="eyebrow">{c.n}</p>
            <div>
              <h2 className="display text-5xl">{c.title}</h2>
              {c.body && <p className="mt-4 max-w-xs text-sm leading-6 text-muted">{c.body}</p>}
              <span className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em]">
                Enter <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
              </span>
            </div>
          </a>
        ))}
      </section>

      {/* Merch Banner */}
      <section aria-labelledby="merch-cta" className="container-editorial py-24 border-b border-line">
        <div className="grid items-end gap-8 border border-line p-8 md:grid-cols-12 md:p-12">
          <div className="md:col-span-8">
            <h2 id="merch-cta" className="display text-5xl md:text-7xl">
              Wear the record.
            </h2>
          </div>
          <div className="md:col-span-4 md:text-right">
            <a href={MERCH_URL} className={buttonClass({ variant: "solid", size: "lg" })}>
              Visit the store <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="container-editorial py-24 border-b border-line scroll-mt-20">
        <p className="eyebrow mb-4">01 / About</p>
        <h2 className="display text-5xl mb-6">The Band</h2>
        <p className="max-w-2xl text-lg text-muted leading-relaxed mb-16">
          {SITE.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bandMembers.map((member) => (
            <div key={member.name} className="border border-line p-6 flex flex-col justify-between min-h-[320px]">
              <div>
                <p className="eyebrow mb-2">{member.number}</p>
                <h3 className="display text-3xl">{member.name}</h3>
                <p className="font-mono text-xs uppercase tracking-widest text-muted mt-1">{member.role}</p>

                {member.image && (
                  <figure className="mt-5">
                    <div className="overflow-hidden border border-line aspect-[3/4]">
                      <img
                        src={member.image}
                        alt={`${member.name} — ${member.role}`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    {member.caption && (
                      <figcaption className="mt-2 font-mono text-xs text-muted">
                        {member.caption}
                      </figcaption>
                    )}
                  </figure>
                )}
              </div>
              <p className="text-sm text-muted mt-6">{member.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Discography Section (Collapsible Accordion) */}
      <section id="releases" className="container-editorial py-24 border-b border-line scroll-mt-20">
        <p className="eyebrow mb-4">02 / Releases</p>
        <h2 className="display text-5xl mb-12">Discography</h2>

        {releases.map((rel) => (
          <ReleaseAccordion key={rel.slug} release={rel} />
        ))}
      </section>

      {/* Contact Section */}
      <section id="contact" className="container-editorial py-24 border-b border-line scroll-mt-20">
        <p className="eyebrow mb-4">03 / Contact</p>
        <h2 className="display text-5xl mb-6">Get in Touch</h2>
        <p className="text-muted max-w-xl text-lg leading-relaxed">
          For questions, press, or direct communication with the band, reach out to us at{" "}
          <a
            href="mailto:wearetushara@gmail.com"
            className="text-fg font-mono underline underline-offset-4 hover:text-muted transition-colors"
          >
            wearetushara@gmail.com
          </a>
          .
        </p>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="container-editorial py-24 scroll-mt-20">
        <p className="eyebrow mb-4">04 / FAQ</p>
        <h2 className="display text-5xl mb-12">Frequently Asked Questions</h2>
        <div className="space-y-8 max-w-3xl">
          <div className="border-b border-line pb-6">
            <h3 className="font-mono text-sm uppercase tracking-wider mb-2">Where is Tushara based?</h3>
            <p className="text-muted text-sm leading-relaxed">We are based out of Hyderabad, Telangana, India.</p>
          </div>
          <div className="border-b border-line pb-6">
            <h3 className="font-mono text-sm uppercase tracking-wider mb-2">How does merchandise fulfillment work?</h3>
            <p className="text-muted text-sm leading-relaxed">All merch items are printed to order and securely fulfilled across regions.</p>
          </div>
          <div className="border-b border-line pb-6">
            <h3 className="font-mono text-sm uppercase tracking-wider mb-2">Can I use your music for sync licensing?</h3>
            <p className="text-muted text-sm leading-relaxed">For sync licensing and usage inquiries, please drop us an email directly.</p>
          </div>
        </div>
      </section>
    </>
  );
}