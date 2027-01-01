import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { signInWithGoogle } from "@/app/shop/actions";
import { LoginOtpForm } from "@/components/shop/login-otp-form";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";
import { safeRelativePath } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({ title: "Sign in", path: "/login", site: "merch", noIndex: true });

const ERRORS: Record<string, string> = {
  AccessDenied: "That account does not have access to this page.",
  OAuthAccountNotLinked: "This email is already linked to a different sign-in method.",
  Configuration: "Sign-in is temporarily unavailable. Please try again later.",
};

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next: rawNext, error } = await searchParams;
  const next = safeRelativePath(rawNext, "/orders");
  const session = await auth();

  // Already signed in and not bounced here by an authorisation failure.
  if (session?.user && !error) redirect(next);

  const message = error ? (ERRORS[error] ?? "Sign-in failed. Please try again.") : null;

  return (
    <section className="container-editorial grid min-h-[70vh] place-items-center py-24">
      <div className="w-full max-w-md border border-line p-8 md:p-10">
        <p className="eyebrow">Tushara / Merch account</p>
        <h1 className="display mt-6 text-5xl">Sign in</h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          Sign in with Google or a one-time email or mobile code to check out and track your orders.
        </p>

        {message && (
          <p role="alert" className="mt-6 border border-fg px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em]">
            {message}
          </p>
        )}

        <form action={signInWithGoogle} className="mt-8">
          <input type="hidden" name="next" value={next} />
          <Button type="submit" size="lg" className="w-full">
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.95S8.78 6.28 12 6.28c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.68 3.72 14.55 2.8 12 2.8 6.92 2.8 2.8 6.92 2.8 12s4.12 9.2 9.2 9.2c5.31 0 8.83-3.73 8.83-8.98 0-.6-.07-1.06-.48-1.12z" />
            </svg>
            Continue with Google
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
          <span className="h-px flex-1 bg-line" />
          <span>Or OTP</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <LoginOtpForm callbackUrl={next} />
      </div>
    </section>
  );
}