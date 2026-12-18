/**
 * Fixed-window limiter kept in memory. Enough for the demo and a single server;
 * apps/api replaces it with a shared store when DATA_SOURCE=api.
 */
export interface RateLimiter {
  check(key: string, now?: number): { allowed: boolean; retryAfterMs: number };
}

export function createRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return {
    check(key, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + windowMs });
        if (hits.size > 5000) {
          for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
        }
        return { allowed: true, retryAfterMs: 0 };
      }
      if (entry.count >= limit) return { allowed: false, retryAfterMs: entry.resetAt - now };
      entry.count += 1;
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}
