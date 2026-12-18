import { createHash } from "node:crypto";
import { themeScript } from "./theme-script";

const sha256 = (text: string) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;

/**
 * Builds the Content-Security-Policy.
 *
 * OPEN DECISION (docs/decisions.md, 2026-12-18): Next 16 inlines its RSC payload as
 * per-page inline scripts, so a single hash cannot cover them and hydration breaks.
 * Interim policy = "unsafe-inline" scripts + SRI integrity on every script file (the
 * Next docs default for static pages). STRICT_INLINE_HASHES keeps the stricter
 * variant ready for when the owner picks per-page hashes or nonces.
 */
const STRICT_INLINE_HASHES = false;
export function buildCsp({ isDev }: { isDev: boolean }): string {
  const scriptSrc = isDev
    ? ["'self'", "'unsafe-inline'", "'unsafe-eval'"]
    : STRICT_INLINE_HASHES
      ? ["'self'", sha256(themeScript)]
      : // A hash in the list would make browsers ignore "unsafe-inline", so none is added.
        ["'self'", "'unsafe-inline'"];

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": scriptSrc,
    // Next.js and next/font inject inline <style>; styles cannot run code.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'"],
    "connect-src": isDev ? ["'self'", "ws:", "wss:"] : ["'self'"],
    "frame-ancestors": ["'none'"],
    "frame-src": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "manifest-src": ["'self'"],
    "worker-src": ["'self'"],
  };

  const policy = Object.entries(directives)
    .map(([key, values]) => `${key} ${values.join(" ")}`)
    .join("; ");
  return isDev ? policy : `${policy}; upgrade-insecure-requests`;
}

export function securityHeaders({ isDev }: { isDev: boolean }) {
  const headers = [
    { key: "Content-Security-Policy", value: buildCsp({ isDev }) },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
  if (!isDev) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    });
  }
  return headers;
}
