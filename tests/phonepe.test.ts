import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildPayRequest,
  computeXVerify,
  PAY_ENDPOINT,
  statusEndpoint,
  verifyAndDecodeCallback,
  verifyXVerify,
  type PhonePeConfig,
} from "@/lib/payments/phonepe";

// PhonePe's public UAT sandbox credentials (documented test values).
const cfg: PhonePeConfig = {
  merchantId: "PGTESTPAYUAT",
  saltKey: "099eb0cd-02cf-4e2a-8aca-3e6c6aff0399",
  saltIndex: "1",
  hostUrl: "https://api-preprod.phonepe.com/apis/pg-sandbox",
};

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

describe("PhonePe X-VERIFY", () => {
  it("builds the pay request checksum as SHA256(base64 + /pg/v1/pay + salt)###index", () => {
    const { base64Payload, xVerify, payload } = buildPayRequest(
      {
        merchantTransactionId: "TSH123",
        merchantUserId: "U1",
        amountPaise: 149900,
        redirectUrl: "https://shop.example.com/continue",
        callbackUrl: "https://shop.example.com/api/webhooks/phonepe",
      },
      cfg,
    );
    expect(payload.paymentInstrument.type).toBe("PAY_PAGE");
    expect(JSON.parse(Buffer.from(base64Payload, "base64").toString())).toMatchObject({ amount: 149900, merchantId: "PGTESTPAYUAT" });
    expect(xVerify).toBe(`${sha(base64Payload + PAY_ENDPOINT + cfg.saltKey)}###1`);
  });

  it("rejects non-integer or sub-rupee amounts", () => {
    const base = { merchantTransactionId: "T", merchantUserId: "U", redirectUrl: "https://x", callbackUrl: "https://x" };
    expect(() => buildPayRequest({ ...base, amountPaise: 99 }, cfg)).toThrow();
    expect(() => buildPayRequest({ ...base, amountPaise: 100.5 }, cfg)).toThrow();
  });

  it("builds the status checksum over the path", () => {
    const path = statusEndpoint(cfg.merchantId, "TSH123");
    expect(path).toBe("/pg/v1/status/PGTESTPAYUAT/TSH123");
    expect(computeXVerify(path, cfg)).toBe(`${sha(path + cfg.saltKey)}###1`);
  });

  it("verifies signatures in constant time and rejects tampering", () => {
    const data = "eyJmb28iOiJiYXIifQ==";
    const good = computeXVerify(data, cfg);
    expect(verifyXVerify(good, data, cfg)).toBe(true);
    expect(verifyXVerify(good.toUpperCase(), data, cfg)).toBe(true);
    expect(verifyXVerify(good, data + "x", cfg)).toBe(false);
    expect(verifyXVerify(good.replace("###1", "###2"), data, cfg)).toBe(false);
    expect(verifyXVerify(null, data, cfg)).toBe(false);
    expect(verifyXVerify("", data, cfg)).toBe(false);
  });
});

describe("PhonePe webhook", () => {
  const callback = {
    success: true,
    code: "PAYMENT_SUCCESS",
    data: { merchantId: "PGTESTPAYUAT", merchantTransactionId: "TSH123", transactionId: "T1", amount: 149900, state: "COMPLETED" },
  };
  const b64 = Buffer.from(JSON.stringify(callback)).toString("base64");

  it("decodes a correctly signed callback", () => {
    const sig = `${sha(b64 + cfg.saltKey)}###1`;
    expect(verifyAndDecodeCallback(b64, sig, cfg)).toEqual(callback);
  });

  it("returns null for a forged signature", () => {
    const forged = `${sha(b64 + "wrong-salt")}###1`;
    expect(verifyAndDecodeCallback(b64, forged, cfg)).toBeNull();
  });

  it("returns null when the payload belongs to another merchant", () => {
    const other = Buffer.from(JSON.stringify({ ...callback, data: { ...callback.data, merchantId: "EVIL" } })).toString("base64");
    expect(verifyAndDecodeCallback(other, `${sha(other + cfg.saltKey)}###1`, cfg)).toBeNull();
  });
});
