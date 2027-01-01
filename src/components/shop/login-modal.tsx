"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";

type Channel = "EMAIL" | "PHONE";
type Step = "INPUT" | "VERIFY";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  callbackUrl?: string;
}

export function LoginModal({
  open,
  onClose,
  onSuccess,
  callbackUrl = "/shop",
}: LoginModalProps) {
  const [channel, setChannel] = useState<Channel>("EMAIL");
  const [step, setStep] = useState<Step>("INPUT");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!open) return null;

  function switchChannel(next: Channel) {
    setChannel(next);
    setStep("INPUT");
    setCode("");
    setError(null);
  }

  async function handleSendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError(
        channel === "EMAIL"
          ? "Enter your email address."
          : "Enter your 10-digit mobile number or +91 format."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, identifier: trimmed }),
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

    const cleanedCode = code.replace(/\D/g, "").slice(0, 6);
    if (cleanedCode.length !== 6) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const verifyRes = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          identifier: identifier.trim(),
          code: cleanedCode,
        }),
      });
      const verifyData = await verifyRes.json().catch(() => ({}));

      if (!verifyRes.ok || !verifyData.proofToken) {
        setError(verifyData.error ?? "Verification failed.");
        return;
      }

      const authRes = await signIn("otp", {
        proofToken: verifyData.proofToken,
        redirect: false,
        callbackUrl,
      });

      if (authRes?.error) {
        setError("Signed-in session could not be created. Try again.");
        return;
      }

      onClose();
      onSuccess?.();
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setError("Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Tushara Merch"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 text-neutral-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Sign in</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Continue with Google or a one-time code to manage orders and checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-neutral-400 hover:bg-neutral-900 hover:text-white"
            aria-label="Close sign-in modal"
          >
            ✕
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading || loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
        >
          {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-neutral-500">
          <div className="h-px flex-1 bg-neutral-800" />
          <span>OR OTP</span>
          <div className="h-px flex-1 bg-neutral-800" />
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-neutral-900 p-1 text-sm">
          <button
            type="button"
            onClick={() => switchChannel("EMAIL")}
            className={`rounded-lg py-1.5 font-medium transition ${
              channel === "EMAIL"
                ? "bg-neutral-800 text-white"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            Email OTP
          </button>
          <button
            type="button"
            onClick={() => switchChannel("PHONE")}
            className={`rounded-lg py-1.5 font-medium transition ${
              channel === "PHONE"
                ? "bg-neutral-800 text-white"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            Mobile OTP
          </button>
        </div>

        {step === "INPUT" ? (
          <form onSubmit={handleSendOtp} className="mt-4 space-y-3">
            <label className="block text-xs font-medium text-neutral-300">
              {channel === "EMAIL" ? "Email address" : "Mobile number"}
            </label>
            <input
              type={channel === "EMAIL" ? "email" : "tel"}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={channel === "EMAIL" ? "you@example.com" : "+91 98765 43210"}
              autoComplete={channel === "EMAIL" ? "email" : "tel"}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-neutral-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-50"
            >
              {loading ? "Sending code..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Sent to {identifier}</span>
              <button
                type="button"
                onClick={() => {
                  setStep("INPUT");
                  setCode("");
                  setError(null);
                }}
                className="underline hover:text-white"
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
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.35em] text-white placeholder:tracking-normal placeholder:text-neutral-500 focus:border-neutral-500 focus:outline-none"
            />

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Sign in"}
            </button>

            <button
              type="button"
              onClick={() => handleSendOtp()}
              disabled={cooldown > 0 || loading}
              className="w-full text-xs text-neutral-400 hover:text-white disabled:opacity-50"
            >
              {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
            </button>
          </form>
        )}

        {error && (
          <p className="mt-3 rounded-lg border border-red-900/60 bg-red-950/50 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}