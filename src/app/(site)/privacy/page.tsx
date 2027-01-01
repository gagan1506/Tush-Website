import { LegalPage } from "@/components/layout/legal-page";
import { buildMetadata } from "@/lib/seo";
import { PRIMARY_DOMAIN } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How Tushara handles personal data on our official band website.",
  path: "/privacy",
});

export default function BandPrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="2026-12-12">
      <p>
        This policy explains how Tushara ("we", "us") handles personal data when you visit{" "}
        {PRIMARY_DOMAIN} (the "Website"). We process data in accordance with applicable Indian data
        protection and IT laws. We collect minimal data and do not sell your personal information.
      </p>

      <h2>1. Data we collect</h2>
      <ul>
        <li>
          <strong>Direct inquiries:</strong> If you email us or use a contact/booking form, we receive the contact
          details and message content you choose to share.
        </li>
        <li>
          <strong>Technical data:</strong> Standard server or hosting logs (such as IP address, browser/user agent,
          requested page, and timestamp) may be processed for security, reliability, and abuse prevention.
        </li>
      </ul>

      <h2>2. Cookies, local storage and external links</h2>
      <ul>
        <li>
          <strong>Local storage / preferences:</strong> We may store basic preferences (such as dark/light theme) in
          your browser.
        </li>
        <li>
          <strong>Third-party platforms:</strong> Links to streaming platforms (such as Spotify, Apple Music, or
          YouTube), social media, or our merchandise store take you to external services governed by their own
          privacy policies.
        </li>
      </ul>

      <h2>3. How we use data</h2>
      <ul>
        <li>To respond to messages, press inquiries, and booking requests.</li>
        <li>To keep the Website secure, fast, and functioning properly.</li>
        <li>To comply with legal obligations when required.</li>
      </ul>

      <h2>4. Sharing and retention</h2>
      <p>
        We do not sell personal data. Information may be processed through infrastructure, email, or messaging tools
        used to run the Website or communicate with you, and is kept only as long as reasonably needed for those
        purposes or required by law.
      </p>

      <h2>5. Your rights and contact</h2>
      <p>
        To ask about, update, or request deletion of personal data you shared with us, or to raise a grievance,
        contact Tushara (Hyderabad, Telangana, India) at{" "}
        <a href="mailto:wearetushara@gmail.com">wearetushara@gmail.com</a>.
      </p>
    </LegalPage>
  );
}