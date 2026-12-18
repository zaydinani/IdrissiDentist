"use client";

import { brand } from "@/brand.config";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";

/**
 * Last-resort error page when the root layout itself fails. It renders without our
 * styles, fonts or translations, so it stays minimal: apology, retry, home and the phone.
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const link = { color: "#A64B2E", fontWeight: 600 };
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          padding: "2rem",
          maxWidth: "40rem",
          margin: "0 auto",
          lineHeight: 1.5,
          background: "#FBF6EF",
          color: "#2B2520",
        }}
      >
        <p>{brand.name}</p>
        <h1>Something broke on our side.</h1>
        <p>Sorry about that. Please try again in a few minutes, or call us.</p>
        <p style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <button type="button" onClick={reset} style={{ minHeight: "44px", padding: "0 1.25rem" }}>
            Try again
          </button>
          {/* A full page load on purpose: the app shell itself is what failed. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={link}>
            Home
          </a>
          <a href={telHref(brand.contact.phone)} style={link}>
            {formatPhone(brand.contact.phone)}
          </a>
          <a href={whatsappHref(brand.contact.whatsapp)} style={link}>
            WhatsApp
          </a>
        </p>
      </body>
    </html>
  );
}
