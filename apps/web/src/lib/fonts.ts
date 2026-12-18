import localFont from "next/font/local";

/**
 * Self-hosted, committed font files (OFL, see CREDITS), so builds work offline.
 * Readex Pro (Arabic) is applied on /ar only; until its file is added, Arabic falls back
 * to the system Arabic stack defined in base/_typography.scss.
 */
export const fraunces = localFont({
  src: [
    { path: "../styles/fonts/fraunces-latin.woff2", weight: "300 700", style: "normal" },
    { path: "../styles/fonts/fraunces-latin-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-display-latin",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const figtree = localFont({
  src: [{ path: "../styles/fonts/figtree-latin.woff2", weight: "300 800", style: "normal" }],
  variable: "--font-text-latin",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Roboto", "sans-serif"],
});
