"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * Route-level error boundary. In production Next.js strips the message of
 * server errors and only exposes `digest`, which maps to the server log entry.
 * We never render error.message or stacks.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") console.error(error);
  }, [error]);

  return (
    <section id="main-content" className="container-editorial grid min-h-[70vh] place-items-center py-24">
      <div className="max-w-lg border border-line p-10">
        <p className="eyebrow">Error</p>
        <h1 className="display mt-4 text-5xl">Something went quiet.</h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          An unexpected error occurred. It has been logged and we will look into it.
          {error.digest ? ` Reference: ${error.digest}` : ""}
        </p>
        <Button className="mt-8" onClick={reset}>
          Try again
        </Button>
      </div>
    </section>
  );
}
