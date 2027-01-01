import "server-only";
import { escapeDiscord } from "@/lib/security/sanitize";

export type Inquiry = {
  name: string;
  email: string;
  subject: string;
  bookingType: string;
  message: string;
  ip: string;
};

const COLOR = 0x71717a; // zinc-500 - matches the monochrome palette

/**
 * Posts a sanitised booking / contact inquiry to a private Discord channel.
 * `allowed_mentions.parse = []` guarantees the message can never ping anyone.
 */
export async function postInquiryToDiscord(inquiry: Inquiry): Promise<void> {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) throw new Error("DISCORD_WEBHOOK_URL is not configured");

  const body = {
    username: "Tushara Inbox",
    allowed_mentions: { parse: [] as string[] },
    embeds: [
      {
        title: escapeDiscord(`${inquiry.bookingType.toUpperCase()} / ${inquiry.subject}`).slice(0, 256),
        description: escapeDiscord(inquiry.message).slice(0, 4000),
        color: COLOR,
        fields: [
          { name: "Name", value: escapeDiscord(inquiry.name).slice(0, 1024), inline: true },
          { name: "Email", value: escapeDiscord(inquiry.email).slice(0, 1024), inline: true },
          { name: "Type", value: escapeDiscord(inquiry.bookingType), inline: true },
        ],
        footer: { text: `IP ${inquiry.ip}` },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Discord webhook HTTP ${res.status}`);
}
