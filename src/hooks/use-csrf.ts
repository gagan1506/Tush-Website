"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Fetches an anti-forgery token from /api/csrf (which also sets the matching
 * HttpOnly SameSite=Strict cookie). `getToken()` always resolves to a token,
 * refetching if the first request has not completed.
 */
export function useCsrf() {
  const tokenRef = useRef<string | null>(null);
  const inflight = useRef<Promise<string> | null>(null);

  const fetchToken = useCallback(() => {
    inflight.current ??= fetch("/api/csrf", { credentials: "same-origin", cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("csrf");
        return r.json() as Promise<{ token: string }>;
      })
      .then(({ token }) => {
        tokenRef.current = token;
        return token;
      })
      .finally(() => {
        inflight.current = null;
      });
    return inflight.current;
  }, []);

  useEffect(() => {
    void fetchToken().catch(() => undefined);
  }, [fetchToken]);

  return useCallback(async () => tokenRef.current ?? fetchToken(), [fetchToken]);
}
