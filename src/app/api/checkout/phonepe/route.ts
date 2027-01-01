import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { checkoutSchema } from "@/lib/validation";
import { CSRF_HEADER, verifyCsrf } from "@/lib/security/csrf";
import { clientIp, LIMITS, rateLimit, rateLimitHeaders } from "@/lib/security/rate-limit";
import { errorResponse, logError } from "@/lib/security/errors";
import { createPendingOrder, applyPaymentResult } from "@/lib/orders";
import { initiatePayment } from "@/lib/payments/phonepe";
import { merchUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * POST /api/checkout/phonepe
 * Body: { items: [{ variantId, quantity }], shipping: {...} }
 * Returns: { redirectUrl } - PhonePe hosted checkout (UPI / QR / cards / net banking)
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Please sign in to check out." }, { status: 401 });
  }

  const rl = rateLimit(`checkout:${session.user.id}:${clientIp(req.headers)}`, LIMITS.checkout.limit, LIMITS.checkout.windowMs);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many checkout attempts. Please wait a minute." }, { status: 429, headers: rateLimitHeaders(rl) });
  }

  if (!(await verifyCsrf(req.headers.get(CSRF_HEADER), req.headers.get("origin")))) {
    return NextResponse.json({ error: "Your session expired. Refresh the page and try again." }, { status: 403 });
  }

  let orderForCleanup: { merchantTransactionId: string; totalPaise: number } | null = null;
  try {
    const input = checkoutSchema.parse(await req.json());
    const order = await createPendingOrder({ id: session.user.id, email: session.user.email }, input);
    orderForCleanup = order;

    const redirectUrl = await initiatePayment({
      merchantTransactionId: order.merchantTransactionId,
      merchantUserId: `U${session.user.id.replace(/[^A-Za-z0-9]/g, "").slice(0, 34)}`,
      amountPaise: order.totalPaise,
      // PhonePe returns the shopper here. /continue performs a same-site
      // client navigation so the SameSite=Strict session cookie is sent.
      redirectUrl: merchUrl(`/continue?next=${encodeURIComponent(`/orders/${order.id}?from=payment`)}`),
      callbackUrl: process.env.PHONEPE_CALLBACK_URL || merchUrl("/api/webhooks/phonepe"),
      mobileNumber: input.shipping.phone,
    });

    return NextResponse.json({ redirectUrl, orderId: order.id }, { headers: rateLimitHeaders(rl) });
  } catch (err) {
    // If PhonePe initiation failed after the order was created, release stock.
    if (orderForCleanup) {
      await applyPaymentResult(
        {
          success: false,
          code: "PAYMENT_ERROR",
          data: { merchantId: "", merchantTransactionId: orderForCleanup.merchantTransactionId, amount: orderForCleanup.totalPaise },
        },
        "status-check",
      ).catch((e) => logError(e, { scope: "checkout-cleanup" }));
    }
    return errorResponse(err, { route: "POST /api/checkout/phonepe", userId: session.user.id });
  }
}
