/**
 * Sliding-window-log rate limiter.
 *
 * Keeps the timestamps of recent hits per key and rejects once `limit` hits
 * fall inside the trailing `windowMs`. In-memory storage is correct for the
 * single-container deployment in docker-compose.yml; if you scale the app
 * horizontally, swap `store` for a shared Redis (e.g. @upstash/ratelimit
 * slidingWindow) - the public API of `rateLimit()` stays the same.
 */

type Store = Map<string, number[]>;

const globalStore = globalThis as unknown as { __tusharaRateLimit?: Store };
const store: Store = (globalStore.__tusharaRateLimit ??= new Map());

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  /** Epoch ms when the oldest hit leaves the window. */
  reset: number;
};

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const windowStart = now - windowMs;
  const hits = (store.get(key) ?? []).filter((t) => t > windowStart);

  if (hits.length >= limit) {
    store.set(key, hits);
    return { success: false, limit, remaining: 0, reset: (hits[0] ?? now) + windowMs };
  }

  hits.push(now);
  store.set(key, hits);
  maybeSweep(now, windowMs);
  return { success: true, limit, remaining: limit - hits.length, reset: (hits[0] ?? now) + windowMs };
}

let lastSweep = 0;
function maybeSweep(now: number, windowMs: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, hits] of store) {
    if (hits.every((t) => t <= now - windowMs)) store.delete(key);
  }
}

/** Test helper. */
export function __resetRateLimitStore() {
  store.clear();
}

/** Preset policies for the public endpoints. */
export const LIMITS = {
  contact: { limit: 5, windowMs: 10 * 60_000 },
  checkout: { limit: 10, windowMs: 60_000 },
  csrf: { limit: 60, windowMs: 60_000 },
  webhook: { limit: 120, windowMs: 60_000 },
} as const;

/**
 * Resolves the client IP. Nginx overwrites X-Real-IP with $remote_addr, so it
 * cannot be spoofed by clients; X-Forwarded-For is only a fallback for local dev.
 */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export function rateLimitHeaders(r: RateLimitResult): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(r.limit),
    "X-RateLimit-Remaining": String(r.remaining),
    "X-RateLimit-Reset": String(Math.ceil(r.reset / 1000)),
    ...(r.success ? {} : { "Retry-After": String(Math.max(1, Math.ceil((r.reset - Date.now()) / 1000))) }),
  };
}
