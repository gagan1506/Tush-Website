import { beforeEach, describe, expect, it } from "vitest";
import { __resetRateLimitStore, clientIp, rateLimit } from "@/lib/security/rate-limit";
import { escapeDiscord, escapeHtml, sanitizeLine, sanitizeText } from "@/lib/security/sanitize";
import { contactSchema, checkoutSchema } from "@/lib/validation";
import { safeRelativePath } from "@/lib/utils";

describe("sliding window rate limiter", () => {
  beforeEach(() => __resetRateLimitStore());

  it("allows up to the limit then blocks", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 1000, t + i).success).toBe(true);
    const blocked = rateLimit("k", 3, 1000, t + 5);
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("slides: hits leaving the window free capacity", () => {
    const t = 2_000_000;
    rateLimit("s", 2, 1000, t);
    rateLimit("s", 2, 1000, t + 500);
    expect(rateLimit("s", 2, 1000, t + 900).success).toBe(false);
    expect(rateLimit("s", 2, 1000, t + 1001).success).toBe(true);
  });

  it("isolates keys", () => {
    rateLimit("a", 1, 1000, 1);
    expect(rateLimit("b", 1, 1000, 1).success).toBe(true);
  });

  it("prefers X-Real-IP set by nginx", () => {
    const h = new Headers({ "x-real-ip": "10.0.0.1", "x-forwarded-for": "6.6.6.6, 10.0.0.1" });
    expect(clientIp(h)).toBe("10.0.0.1");
  });
});

describe("sanitisation", () => {
  it("strips tags, angle brackets and control characters", () => {
    expect(sanitizeText("<script>alert(1)</script>hi\u0000 there")).toBe("alert(1)hi there");
    expect(sanitizeText("a < b > c")).toBe("a  b  c");
    expect(sanitizeLine("one\n\ntwo   three")).toBe("one two three");
  });

  it("escapes HTML", () => {
    expect(escapeHtml(`<img src=x onerror="a">`)).toBe("&lt;img src=x onerror=&quot;a&quot;&gt;");
  });

  it("neutralises Discord mentions and markdown", () => {
    expect(escapeDiscord("@everyone")).not.toBe("@everyone");
    expect(escapeDiscord("<@123456>")).toBe("mention-removed");
    expect(escapeDiscord("[x](http://evil)")).toBe("\\[x\\]\\(http://evil\\)");
  });
});

describe("validation schemas", () => {
  it("accepts a valid contact submission and sanitises it", () => {
    const r = contactSchema.parse({
      name: "  Asha <b>K</b> ",
      email: "ASHA@Example.com",
      subject: "Festival booking",
      bookingType: "live-booking",
      message: "We would love to have Tushara headline our December festival.",
    });
    expect(r.name).toBe("Asha K");
    expect(r.email).toBe("asha@example.com");
  });

  it("rejects bad booking types and short messages", () => {
    expect(contactSchema.safeParse({ name: "Al", email: "a@b.co", subject: "Hey", bookingType: "x", message: "short" }).success).toBe(false);
  });

  it("rejects tampered checkout quantities", () => {
    const base = {
      shipping: { name: "Asha K", phone: "9876543210", line1: "12 MG Road", city: "Bengaluru", state: "Karnataka", postal: "560001" },
    };
    expect(checkoutSchema.safeParse({ ...base, items: [{ variantId: "ckabcdefghijklmnopqrstuvw", quantity: 0 }] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, items: [{ variantId: "ckabcdefghijklmnopqrstuvw", quantity: 2 }] }).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...base, items: [] }).success).toBe(false);
  });
});

describe("safeRelativePath (open redirect guard)", () => {
  it.each([
    ["/orders/abc", "/orders/abc"],
    ["//evil.com", "/"],
    ["/\\evil.com", "/"],
    ["https://evil.com", "/"],
    ["javascript:alert(1)", "/"],
    [null, "/"],
  ])("%s -> %s", (input, expected) => {
    expect(safeRelativePath(input)).toBe(expected);
  });
});
