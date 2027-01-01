import { headers } from "next/headers";

/**
 * Renders JSON-LD structured data. `<` is escaped so data can never break out
 * of the script element; the CSP nonce is attached for strict-dynamic.
 */
export async function JsonLd({ data }: { data: object }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: json }} />;
}
