import { NextResponse, type NextRequest } from "next/server";
import { contactSchema } from "@/lib/validation";
import { CSRF_HEADER, verifyCsrf } from "@/lib/security/csrf";
import { clientIp, LIMITS, rateLimit, rateLimitHeaders } from "@/lib/security/rate-limit";
import { errorResponse } from "@/lib/security/errors";
import { postInquiryToDiscord } from "@/lib/notify/discord";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  const rl = rateLimit(`contact:${ip}`, LIMITS.contact.limit, LIMITS.contact.windowMs);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many messages. Please try again in a few minutes." },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  if (!(await verifyCsrf(req.headers.get(CSRF_HEADER), req.headers.get("origin")))) {
    return NextResponse.json({ error: "Your session expired. Refresh the page and try again." }, { status: 403 });
  }

  try {
    const data = contactSchema.parse(await req.json());

    // Honeypot tripped: pretend success, drop silently.
    if (data.website) return NextResponse.json({ ok: true });

    await postInquiryToDiscord({ ...data, ip });
    return NextResponse.json({ ok: true }, { headers: rateLimitHeaders(rl) });
  } catch (err) {
    return errorResponse(err, { route: "POST /api/contact" });
  }
}
