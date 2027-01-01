"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ContinueRedirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(to);
  }, [router, to]);
  return (
    <noscript>
      <Link href={to} className="mt-6 inline-block underline">
        Continue
      </Link>
    </noscript>
  );
}
