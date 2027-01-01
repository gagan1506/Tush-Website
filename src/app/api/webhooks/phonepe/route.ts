import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { phonePeConfig, verifyAndDecodeCallback } from "@/lib/payments/phonepe";
import { applyPaymentResult } from "@/lib/orders";
import { clientIp, LIMITS, rateLimit } from "@/lib/security/rate-limit";
import { logError } from "@/lib/security/errors";

export const dynamic = "force-dynamic";

const bodySchema = z.object({ response: z.string().min(1).max(20_000).regex(/^[A-Za-z0-9+/=]+$/) });

/**
 * PhonePe server-to-server callback:
 *   https://[YOUR_MERCH_SUBDOMAIN]/api/webhooks/phonepe
 *
 * The X-VERIFY header is validated (constant time) BEFORE the base64 payload
 * is decoded or trusted. Not CSRF-token protected by design: the caller is
 * PhonePe, authenticated by the salted SHA256 signature instead.
 */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`webhook:${clientIp(req.headers)}`, LIMITS.webhook.limit, LIMITS.webhook.windowMs);
  if (!rl.success) return NextResponse.json({ ok: false }, { status: 429 });

  try {
    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

    const result = verifyAndDecodeCallback(parsed.data.response, req.headers.get("x-verify"), phonePeConfig());
    if (!result) {
      logError(new Error("PhonePe webhook signature verification failed"), { ip: clientIp(req.headers) });
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    await applyPaymentResult(result, "webhook");
    return NextResponse.json({ ok: true });
  } catch (err) {
    // 500 makes PhonePe retry; details stay in our logs only.
    logError(err, { route: "POST /api/webhooks/phonepe" });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
