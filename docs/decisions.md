# Decisions log

Newest first. **OPEN** items wait for the owner (Zayd); nothing OPEN is decided alone.

## OPEN

### D-17 · Home JS budget of 150 KB gzip (2026-12-18)

**Measured** (production build, /en holding page with the full layout): 203 KB gzip in total.

- About 160 KB is the framework itself: react-dom, the Next 16 app router and its runtime.
  It is there before any template code.
- 14 KB is next-intl's message formatter, used by the client leaves.
- 12.5 KB is all of our layout code: menu, intro loader, cookie banner, nav, language switch,
  sticky bar.
- Already removed: about 30 KB of zod that reached the browser through `brand.config`.

The 150 KB target can't be met with the locked stack, so I need the owner to choose.

**Options:**

- **A. Budget our code only (my pick):** at most 50 KB gzip on top of the framework, checked
  per route. This is how Lighthouse and the Next team treat framework cost.
- **B. Raise the total to 220 KB** and keep it as one number.
- **C. Cut next-intl from client leaves** (pass strings as props): saves about 14 KB and
  stays near 190 KB. Still over 150 KB.

## Closed

| #    | Date       | Decision                                                                                                                                                                                              | Why                                                                                                                              |
| ---- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| D-16 | 2026-12-18 | Admin dashboard UI stays SHOULD (built on demoRepo after the public site)                                                                                                                             | Owner delegated; it sells the template but the public site comes first                                                           |
| D-15 | 2026-12-18 | Stay on ESLint 9.39.5 until `eslint-config-next` supports ESLint 10; the install deprecation warning is accepted                                                                                      | Owner delegated; no working alternative today                                                                                    |
| D-14 | 2026-12-18 | Fonts: committed Fraunces files verified byte-identical to the official Google Fonts build with SOFT 0–100, opsz, wght. Readex Pro (Arabic subset, OFL) added, loaded on /ar only, not preloaded      | Owner approved the download                                                                                                      |
| D-12 | 2026-12-18 | CSP option B: `script-src 'self' 'unsafe-inline'` + SRI on script files; pages stay static. Revisit with option C (per-page hashes) if a buyer needs a strict CSP                                     | Owner delegated. Next 16 inline RSC scripts differ per page; nonces would make every page dynamic; no user HTML is ever rendered |
| D-11 | 2026-12-18 | Clinic times follow runtime tz data for `Africa/Casablanca`, never a fixed offset. On this machine (tzdata 2026e) Casablanca is UTC+0 all year                                                        | Morocco has changed its offset rules repeatedly; tests compare against the runtime's tz data                                     |
| D-10 | 2026-12-18 | `/kit` lives at `/[locale]/kit` (`/kit` redirects to it) so the kit can be checked in RTL; 404 in production unless `ENABLE_KIT=true`                                                                 | One root layout under `[locale]`; RTL review                                                                                     |
| D-09 | 2026-12-18 | TypeScript pinned 6.0.3, ESLint 9.39.5                                                                                                                                                                | `eslint-config-next` needs TS <6.1; its React plugin doesn't support ESLint 10 yet                                               |
| D-08 | 2026-12-18 | No `@vitejs/plugin-react`, no `jest-dom`                                                                                                                                                              | Not approved; vitest handles JSX on its own and plain assertions are enough                                                      |
| D-07 | 2026-12-18 | Copy fixes on the design: "Cancel online up to 24 hours before"; "NO. 01 · CHECK-UPS"; emergency tile "Call us: we'll tell you when you can come today"; Sunday "Closed"                              | "Free" implied a fee, "most booked" is a popularity claim, same-day promise not guaranteed                                       |
| D-06 | 2026-12-18 | Real-people photos (free licence, placeholder) replace the illustrated dentist from the design                                                                                                        | Brief: real people                                                                                                               |
| D-05 | 2026-12-18 | Intro loader: clay screen, cream smile line, zipper split                                                                                                                                             | Owner brief (replaces "clay line on cream" in 02)                                                                                |
| D-04 | 2026-12-18 | Fonts self-hosted with `next/font/local`, files committed                                                                                                                                             | Offline builds on any machine                                                                                                    |
| D-03 | 2026-12-18 | Repo root is `D:\projects\Altio\IdrissiDentist`, package `template-dental`                                                                                                                            | Owner                                                                                                                            |
| D-02 | 2026-12-18 | Dev dependencies approved: sass, vitest, @testing-library/react, jsdom, @playwright/test, @axe-core/playwright, eslint, eslint-config-next, prettier, typescript, @types/*, sharp                     | Owner                                                                                                                            |
| D-01 | 2026-12-18 | No `/insurance` page (home section + FAQ group); `/legal` and `/privacy` single pages; no newsletter; two before/after sliders; dashboard EN/FR/AR; "first available" allowed; booking window 8 weeks | Owner brief, replaces parts of `03-site-map-and-pages.md`                                                                        |
| —    | 2026-12-15 | Steps 1–4 decisions (clinic, no prices, trust sections switchable, booking by calendar, name + phone required, real people, EN/FR/AR)                                                                 | See `roadmap/01` §10 and `02` §11                                                                                                |
