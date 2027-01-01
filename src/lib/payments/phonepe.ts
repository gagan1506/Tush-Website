import { createHash, timingSafeEqual } from "node:crypto";

/**
 * PhonePe Business - PG v1 Standard Checkout (PAY_PAGE).
 *
 * PAY_PAGE renders PhonePe's hosted page, which offers UPI (intent + collect),
 * UPI QR, credit / debit cards and net banking.
 *
 * Checksums (X-VERIFY):
 *   pay request : SHA256(base64Payload + "/pg/v1/pay" + saltKey) + "###" + saltIndex
 *   status check: SHA256("/pg/v1/status/{mid}/{mtid}" + saltKey) + "###" + saltIndex
 *   S2S callback: SHA256(base64Response + saltKey) + "###" + saltIndex
 *
 * This module has no Next.js dependencies so it can be unit tested directly.
 */

export type PhonePeConfig = {
  merchantId: string;
  saltKey: string;
  saltIndex: string;
  hostUrl: string;
};

export function phonePeConfig(): PhonePeConfig {
  const merchantId = process.env.PHONEPE_MERCHANT_ID;
  const saltKey = process.env.PHONEPE_SALT_KEY;
  const saltIndex = process.env.PHONEPE_SALT_INDEX;
  const hostUrl = process.env.PHONEPE_HOST_URL;
  if (!merchantId || !saltKey || !saltIndex || !hostUrl) {
    throw new Error("PhonePe is not configured (PHONEPE_MERCHANT_ID / SALT_KEY / SALT_INDEX / HOST_URL)");
  }
  return { merchantId, saltKey, saltIndex, hostUrl: hostUrl.replace(/\/$/, "") };
}

export const PAY_ENDPOINT = "/pg/v1/pay";
export const statusEndpoint = (merchantId: string, merchantTransactionId: string) =>
  `/pg/v1/status/${encodeURIComponent(merchantId)}/${encodeURIComponent(merchantTransactionId)}`;

export function sha256Hex(input: string): string {
  return createHash("sha256").update(input, "utf8").digest("hex");
}

/** Generic X-VERIFY builder: SHA256(body + path + saltKey)###saltIndex */
export function computeXVerify(data: string, cfg: Pick<PhonePeConfig, "saltKey" | "saltIndex">): string {
  return `${sha256Hex(data + cfg.saltKey)}###${cfg.saltIndex}`;
}

/** Constant-time comparison of a received X-VERIFY header with the expected value. */
export function verifyXVerify(
  received: string | null | undefined,
  data: string,
  cfg: Pick<PhonePeConfig, "saltKey" | "saltIndex">,
): boolean {
  if (!received) return false;
  const expected = computeXVerify(data, cfg);
  const a = Buffer.from(received.trim().toLowerCase());
  const b = Buffer.from(expected.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

export type PayRequestInput = {
  merchantTransactionId: string;
  merchantUserId: string;
  amountPaise: number;
  redirectUrl: string;
  callbackUrl: string;
  mobileNumber?: string;
};

export function buildPayRequest(input: PayRequestInput, cfg: PhonePeConfig) {
  if (!Number.isInteger(input.amountPaise) || input.amountPaise < 100) {
    throw new Error("PhonePe amount must be an integer number of paise >= 100");
  }
  const payload = {
    merchantId: cfg.merchantId,
    merchantTransactionId: input.merchantTransactionId,
    merchantUserId: input.merchantUserId,
    amount: input.amountPaise,
    redirectUrl: input.redirectUrl,
    redirectMode: "REDIRECT",
    callbackUrl: input.callbackUrl,
    ...(input.mobileNumber ? { mobileNumber: input.mobileNumber } : {}),
    paymentInstrument: { type: "PAY_PAGE" },
  };
  const base64Payload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
  const xVerify = computeXVerify(base64Payload + PAY_ENDPOINT, cfg);
  return { payload, base64Payload, xVerify };
}

type PayResponse = {
  success: boolean;
  code: string;
  message?: string;
  data?: { instrumentResponse?: { redirectInfo?: { url?: string } } };
};

/** Initiates the payment and returns PhonePe's hosted checkout URL. */
export async function initiatePayment(input: PayRequestInput, cfg = phonePeConfig()): Promise<string> {
  const { base64Payload, xVerify } = buildPayRequest(input, cfg);

  const res = await fetch(`${cfg.hostUrl}${PAY_ENDPOINT}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", accept: "application/json", "X-VERIFY": xVerify },
    body: JSON.stringify({ request: base64Payload }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const json = (await res.json().catch(() => null)) as PayResponse | null;
  const url = json?.data?.instrumentResponse?.redirectInfo?.url;
  if (!res.ok || !json?.success || !url) {
    throw new Error(`PhonePe pay request failed: HTTP ${res.status} ${json?.code ?? ""} ${json?.message ?? ""}`);
  }
  return url;
}

export type PhonePePaymentData = {
  merchantId: string;
  merchantTransactionId: string;
  transactionId?: string;
  amount: number;
  state?: "COMPLETED" | "FAILED" | "PENDING" | string;
  responseCode?: string;
  paymentInstrument?: { type?: string } | null;
};

export type PhonePeResult = {
  success: boolean;
  code: string; // PAYMENT_SUCCESS | PAYMENT_ERROR | PAYMENT_PENDING | ...
  message?: string;
  data?: PhonePePaymentData;
};

/**
 * Verifies and decodes the S2S callback body `{ "response": "<base64>" }`.
 * Returns null when the signature is missing or does not match - callers must
 * then reject the request WITHOUT parsing the payload.
 */
export function verifyAndDecodeCallback(
  base64Response: string,
  xVerifyHeader: string | null,
  cfg: PhonePeConfig,
): PhonePeResult | null {
  if (!verifyXVerify(xVerifyHeader, base64Response, cfg)) return null;
  const decoded = JSON.parse(Buffer.from(base64Response, "base64").toString("utf8")) as PhonePeResult;
  if (decoded.data?.merchantId !== cfg.merchantId) return null;
  return decoded;
}

/** Server-to-server status check: the authoritative source of truth. */
export async function checkPaymentStatus(merchantTransactionId: string, cfg = phonePeConfig()): Promise<PhonePeResult> {
  const path = statusEndpoint(cfg.merchantId, merchantTransactionId);
  const res = await fetch(`${cfg.hostUrl}${path}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      accept: "application/json",
      "X-VERIFY": computeXVerify(path, cfg),
      "X-MERCHANT-ID": cfg.merchantId,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await res.json().catch(() => null)) as PhonePeResult | null;
  if (!json) throw new Error(`PhonePe status check failed: HTTP ${res.status}`);
  return json;
}
