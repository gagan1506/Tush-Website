import { LegalPage } from "@/components/layout/legal-page";
import { buildMetadata } from "@/lib/seo";
import { PRIMARY_DOMAIN } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Terms of Service",
  description: "Terms governing use of the official Tushara website.",
  path: "/terms",
});

export default function BandTermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="2026-12-12">
      <p>
        These terms govern your use of {PRIMARY_DOMAIN} (the "Website"). By accessing or using the Website,
        you agree to these terms. If you do not agree, please do not use the Website.
      </p>

      <h2>1. Intellectual property</h2>
      <p>
        All music, lyrics, liner notes, artwork, photographs, video, logos and text featured on the Website are owned
        by Tushara or its licensors and are protected by copyright and trademark law. You may browse the Website and
        share links for personal, non-commercial use. Any other use, including sync licensing, sampling, broadcast,
        distribution or commercial reproduction, requires prior written permission from us.
      </p>

      <h2>2. Third-party links and services</h2>
      <p>
        The Website may link to external platforms such as streaming services, social media networks or our merchandise
        store. We do not control those third-party sites and are not responsible for their content, availability or
        policies.
      </p>

      <h2>3. Acceptable use</h2>
      <p>
        You must not attempt to disrupt, probe or overload the Website, bypass security or rate limits, scrape content
        at scale or use the Website for any unlawful purpose.
      </p>

      <h2>4. Bookings and inquiries</h2>
      <p>
        Reaching out for press, live shows or collaborations does not create a binding commitment. Live performances
        and licensing engagements are confirmed only by a separate written agreement.
      </p>

      <h2>5. Disclaimer and limitation of liability</h2>
      <p>
        The Website is provided "as is" and "as available" without warranties of any kind. To the
        fullest extent permitted by applicable law, Tushara is not liable for indirect, incidental or consequential
        damages arising from your use of or inability to access the Website.
      </p>

      <h2>6. Governing law</h2>
      <p>
        These terms are governed by the laws of India, and courts in Hyderabad, Telangana shall have jurisdiction over
        disputes arising out of or relating to the Website, subject to applicable law.
      </p>

      <h2>7. Contact</h2>
      <p>
        Questions about these terms: <a href="mailto:wearetushara@gmail.com">wearetushara@gmail.com</a>.
      </p>
    </LegalPage>
  );
}