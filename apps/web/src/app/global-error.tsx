"use client";

import { brand } from "@/brand.config";
import { formatPhone, telHref } from "@/lib/utils/phone";

/**
 * Last-resort error page when the root layout itself fails. It renders without our
 * styles or translations, so it stays minimal and keeps the phone number visible.
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          padding: "2rem",
          background: "#FBF6EF",
          color: "#2B2520",
        }}
      >
        <h1>{brand.name}</h1>
        <p>
          <a href={telHref(brand.contact.phone)}>{formatPhone(brand.contact.phone)}</a>
        </p>
        <button type="button" onClick={reset}>
          ↻
        </button>
      </body>
    </html>
  );
}
