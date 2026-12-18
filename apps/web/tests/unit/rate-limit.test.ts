import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/utils/rate-limit";

describe("rate limiter", () => {
  it("allows up to the limit per window, then blocks until reset", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(limiter.check("ip", 0).allowed).toBe(true);
    expect(limiter.check("ip", 10).allowed).toBe(true);
    const blocked = limiter.check("ip", 20);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(980);
    expect(limiter.check("other", 20).allowed).toBe(true);
    expect(limiter.check("ip", 1001).allowed).toBe(true);
  });
});
