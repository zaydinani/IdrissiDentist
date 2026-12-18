# Decisions log

Newest first. **OPEN** items wait for the owner (Zayd); nothing OPEN is decided alone.

## OPEN

### D-12 · Content-Security-Policy for scripts (2026-12-18)

**Found:** Next 16 writes its React Server Components payload into each page as about 13
inline `<script>self.__next_f.push(…)</script>` tags. Their contents differ per page and per
build, so the planned "one fixed hash" policy blocked them and the page never hydrated
(checked in a production build: 13 CSP violations, no interactivity).

**Interim (live now):** `script-src 'self' 'unsafe-inline'` plus SRI (`experimental.sri`,
sha256 `integrity` on every script file). Pages stay static. Toggle in
`src/lib/security/headers.ts` (`STRICT_INLINE_HASHES`). All other directives unchanged
(`frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'`, …).

**Options:**

- **A. Nonces** via `proxy.ts`: strictest, but every page renders per request (no static
  pages, no CDN caching, slower TTFB).
- **B. Keep the interim**: the Next docs' default for static sites. Risk is limited because
  no user content is ever rendered as HTML (React escapes everything, no
  `dangerouslySetInnerHTML` except constants and JSON-LD).
- **C. Per-page hashes**: a postbuild script hashes every inline script of every prerendered
  page into a manifest; `proxy.ts` sends the matching CSP per path. Strict and static, but more
  moving parts and must be re-run on every build.

### D-13 · Font files (2026-12-18)

The Latin Fraunces (normal + italic) and Figtree files were taken from the approved design
bundle (OFL). Not yet confirmed: whether that Fraunces file carries the SOFT axis. Readex Pro
(Arabic) is not in the repo yet; /ar falls back to the system Arabic font. **Needs owner OK to
download** the official files (Fraunces variable with SOFT/opsz/wght from the Undercase Type
GitHub repo; Readex Pro from Google Fonts / its GitHub repo).

## Closed

| #    | Date       | Decision                                                                                                                                                                                              | Why                                                                                          |
| ---- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| D-11 | 2026-12-18 | Clinic times follow runtime tz data for `Africa/Casablanca`, never a fixed offset. On this machine (tzdata 2026e) Casablanca is UTC+0 all year                                                        | Morocco has changed its offset rules repeatedly; tests compare against the runtime's tz data |
| D-10 | 2026-12-18 | `/kit` lives at `/[locale]/kit` (`/kit` redirects to it) so the kit can be checked in RTL; 404 in production unless `ENABLE_KIT=true`                                                                 | One root layout under `[locale]`; RTL review                                                 |
| D-09 | 2026-12-18 | TypeScript pinned 6.0.3, ESLint 9.39.5                                                                                                                                                                | `eslint-config-next` needs TS <6.1; its React plugin doesn't support ESLint 10 yet           |
| D-08 | 2026-12-18 | No `@vitejs/plugin-react`, no `jest-dom`                                                                                                                                                              | Not approved; vitest handles JSX on its own and plain assertions are enough                  |
| D-07 | 2026-12-18 | Copy fixes on the design: "Cancel online up to 24 hours before"; "NO. 01 · CHECK-UPS"; emergency tile "Call us: we'll tell you when you can come today"; Sunday "Closed"                              | "Free" implied a fee, "most booked" is a popularity claim, same-day promise not guaranteed   |
| D-06 | 2026-12-18 | Real-people photos (free licence, placeholder) replace the illustrated dentist from the design                                                                                                        | Brief: real people                                                                           |
| D-05 | 2026-12-18 | Intro loader: clay screen, cream smile line, zipper split                                                                                                                                             | Owner brief (replaces "clay line on cream" in 02)                                            |
| D-04 | 2026-12-18 | Fonts self-hosted with `next/font/local`, files committed                                                                                                                                             | Offline builds on any machine                                                                |
| D-03 | 2026-12-18 | Repo root is `D:\projects\Altio\IdrissiDentist`, package `template-dental`                                                                                                                            | Owner                                                                                        |
| D-02 | 2026-12-18 | Dev dependencies approved: sass, vitest, @testing-library/react, jsdom, @playwright/test, @axe-core/playwright, eslint, eslint-config-next, prettier, typescript, @types/*, sharp                     | Owner                                                                                        |
| D-01 | 2026-12-18 | No `/insurance` page (home section + FAQ group); `/legal` and `/privacy` single pages; no newsletter; two before/after sliders; dashboard EN/FR/AR; "first available" allowed; booking window 8 weeks | Owner brief, replaces parts of `03-site-map-and-pages.md`                                    |
| —    | 2026-12-15 | Steps 1–4 decisions (clinic, no prices, trust sections switchable, booking by calendar, name + phone required, real people, EN/FR/AR)                                                                 | See `roadmap/01` §10 and `02` §11                                                            |
