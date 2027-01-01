import { ContactForm } from "@/components/contact/contact-form";
import { buildMetadata } from "@/lib/seo";
import { PRIMARY_DOMAIN } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Contact & Booking",
  description: "Book Tushara for festivals, colleges and private shows, or reach our management and press team.",
  path: "/contact",
});

const contacts = [
  {
    label: "Management",
    name: "Long Exposure Artist Management",
    lines: [`management@${PRIMARY_DOMAIN}`, "+91 [MANAGEMENT_PHONE]"],
  },
  {
    label: "Press",
    name: "Press & Interviews",
    lines: [`press@${PRIMARY_DOMAIN}`, "EPK available on request"],
  },
  {
    label: "Technical rider",
    name: "Front of House / Production",
    lines: [`tech@${PRIMARY_DOMAIN}`, "6-piece, 14 inputs, 5 IEM mixes"],
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="container-editorial pb-16 pt-24">
        <p className="eyebrow">Contact / Booking</p>
        <h1 className="display mt-6 max-w-4xl text-6xl md:text-8xl">Bring us to your city.</h1>
      </section>

      <section className="container-editorial grid gap-16 border-t border-line pt-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="eyebrow mb-8">Send an inquiry</h2>
          <ContactForm />
        </div>

        <aside aria-label="Direct contacts" className="lg:col-span-4 lg:col-start-9">
          <h2 className="eyebrow mb-8">Direct</h2>
          <ul className="border-t border-line">
            {contacts.map((c) => (
              <li key={c.label} className="border-b border-line py-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted">{c.label}</p>
                <p className="mt-2 font-display text-2xl">{c.name}</p>
                {c.lines.map((l) => (
                  <p key={l} className="mt-1 select-all font-mono text-sm text-muted">
                    {l}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </>
  );
}
