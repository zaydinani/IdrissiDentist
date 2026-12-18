import localFont from "next/font/local";

/**
 * Self-hosted, committed font files (OFL, see CREDITS), so builds work offline.
 * Readex Pro (Arabic) is applied on /ar only.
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

/**
 * Arabic only. Not preloaded: the browser fetches it the first time Arabic text renders,
 * so /en and /fr never download it.
 */
export const readexPro = localFont({
  src: [{ path: "../styles/fonts/readex-pro-arabic.woff2", weight: "300 600", style: "normal" }],
  variable: "--font-arabic-local",
  display: "swap",
  preload: false,
  fallback: ["Segoe UI", "Tahoma", "sans-serif"],
});
