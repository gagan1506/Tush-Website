"use client";

/** Last-resort boundary (replaces the root layout). Self-contained styles. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", background: "#09090b", color: "#f4f4f5", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center" }}>
        <div style={{ border: "1px solid #27272a", padding: 40, maxWidth: 480 }}>
          <p style={{ fontSize: 11, letterSpacing: "0.32em", textTransform: "uppercase", color: "#a1a1aa" }}>Error</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 40, margin: "16px 0" }}>Something went quiet.</h1>
          <p style={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.6 }}>
            An unexpected error occurred.{error.digest ? ` Reference: ${error.digest}` : ""}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, padding: "14px 24px", background: "#f4f4f5", color: "#09090b", border: "1px solid #f4f4f5", borderRadius: 0, fontSize: 11, letterSpacing: "0.24em", textTransform: "uppercase", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
