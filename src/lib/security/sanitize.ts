/**
 * Input sanitisation helpers.
 *
 * Layers of XSS defence in this app:
 *   1. zod validation of every request body (shape, length, charset)
 *   2. sanitizeText() strips markup and control characters on the way IN
 *   3. React escapes all interpolated text on the way OUT
 *   4. escapeHtml() for HTML email bodies (outside React)
 *   5. nonce-based Content-Security-Policy (src/middleware.ts)
 */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g;
const TAGS = /<\/?[a-z][^>]*>/gi;

export function sanitizeText(value: string, maxLength = 5000): string {
  return value
    .normalize("NFKC")
    .replace(CONTROL_CHARS, "")
    .replace(TAGS, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
}

/** Single-line variant: also collapses newlines and repeated whitespace. */
export function sanitizeLine(value: string, maxLength = 200): string {
  return sanitizeText(value, maxLength).replace(/\s+/g, " ");
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;",
  "`": "&#x60;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"'/`]/g, (c) => HTML_ESCAPES[c] ?? c);
}

/**
 * Neutralises Discord markdown / mentions so user input cannot ping @everyone
 * or inject masked links into the private booking channel.
 */
export function escapeDiscord(value: string): string {
  return value
    .replace(/@(everyone|here)/gi, "@\u200b$1")
    .replace(/<@[!&]?\d+>/g, "mention-removed")
    .replace(/([\\`*_~|>[\]()])/g, "\\$1");
}
