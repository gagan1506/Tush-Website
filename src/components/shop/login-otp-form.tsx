"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

type Channel = "EMAIL" | "PHONE";
type Step = "INPUT" | "VERIFY";

function normalizePhone(raw: string) {
  const trimmed = raw.trim();
  if (trimmed.startsWith("+")) {
    return "+" + trimmed.slice(1).replace(/\D/g, "");
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  return digits ? `+${digits}` : "";
}

export function LoginOtpForm({ callbackUrl = "/orders" }: { callbackUrl?: string }) {
  const router = useRouter();
  const [channel, setChannel] = useState<Channel>("EMAIL");
  const [step, setStep] = useState<Step>("INPUT");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  function switchChannel(nextChannel: Channel) {
    setChannel(nextChannel);
    setStep("INPUT");
    setCode("");
    setError(null);
  }

  function getNormalizedIdentifier() {
    const trimmed = identifier.trim();
    return channel === "PHONE" ? normalizePhone(trimmed) : trimmed.toLowerCase();
  }

  async function handleSendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);

    const normalized = getNormalizedIdentifier();
    if (!normalized) {
      setError(channel === "EMAIL" ? "Enter your email address." : "Enter your mobile number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, identifier: normalized }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not send code.");
        return;
      }
      setStep("VERIFY");
      setCooldown(60);
    } catch {
      setError("Network error while sending code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const normalized = getNormalizedIdentifier();
    const cleaned = code.replace(/\D/g, "").slice(0, 6);
    if (cleaned.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, identifier: normalized, code: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.proofToken) {
        setError(data.error ?? "Verification failed.");
        return;
      }

      const authRes = await signIn("otp", {
        proofToken: data.proofToken,
        redirect: false,
        callbackUrl,
      });
      if (authRes?.error) {
        setError("Could not complete sign-in.");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 border border-line p-1 font-mono text-[11px] uppercase tracking-[0.14em]">
        <button
          type="button"
          onClick={() => switchChannel("EMAIL")}
          className={`py-2 transition ${
            channel === "EMAIL"
              ? "bg-white text-black"
              : "text-muted hover:text-fg"
          }`}
        >
          Email OTP
        </button>
        <button
          type="button"
          onClick={() => switchChannel("PHONE")}
          className={`py-2 transition ${
            channel === "PHONE"
              ? "bg-white text-black"
              : "text-muted hover:text-fg"
          }`}
        >
          Mobile OTP
        </button>
      </div>

      {step === "INPUT" ? (
        <form onSubmit={handleSendOtp} className="space-y-3">
          <input
            type={channel === "EMAIL" ? "email" : "tel"}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={channel === "EMAIL" ? "Enter email address" : "Enter mobile number"}
            autoComplete={channel === "EMAIL" ? "email" : "tel"}
            className="w-full border border-line bg-transparent px-3.5 py-2.5 text-sm text-fg placeholder:text-muted focus:border-fg focus:outline-none"
          />
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Sending code..." : "Send OTP"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-3">
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <span>Sent to {getNormalizedIdentifier()}</span>
            <button
              type="button"
              onClick={() => {
                setStep("INPUT");
                setCode("");
                setError(null);
              }}
              className="underline hover:text-fg"
            >
              Change
            </button>
          </div>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit code"
            className="w-full border border-line bg-transparent px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.35em] text-fg focus:border-fg focus:outline-none"
          />
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Verifying..." : "Verify & sign in"}
          </Button>
          <button
            type="button"
            disabled={cooldown > 0 || loading}
            onClick={() => handleSendOtp()}
            className="w-full font-mono text-[11px] text-muted hover:text-fg disabled:opacity-50"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="border border-fg px-3 py-2 font-mono text-[11px] text-fg">
          {error}
        </p>
      )}
    </div>
  );
}