import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { JsonLd } from "@/components/seo/json-ld";
import { faq } from "@/content/faq";
import { buildMetadata, faqJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "FAQ",
  description: "Shipping, returns, tour dates, sizing and licensing: answers to common questions about Tushara.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faq)} />
      <section className="container-editorial pb-16 pt-24">
        <p className="eyebrow">Questions / {faq.length}</p>
        <h1 className="display mt-6 text-7xl md:text-9xl">FAQ</h1>
      </section>
      <section className="container-editorial grid lg:grid-cols-12">
        <Accordion className="lg:col-span-9">
          {faq.map((item, i) => (
            <AccordionItem
              key={item.id}
              defaultOpen={i === 0}
              title={
                <>
                  <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-2xl md:text-3xl">{item.question}</span>
                </>
              }
            >
              <p className="max-w-3xl pl-0 text-[15px] leading-7 text-muted sm:pl-10">{item.answer}</p>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
