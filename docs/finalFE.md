# finalFE — Front-end backlog

Project: `template-dental` — Cabinet Dentaire Dr. Idrissi
Date: 2026-12-18 (statuses updated after the pages phase)
Source: `roadmap/00-code-plan.md`

Priority: **MUST** (ships in v1) · **SHOULD** (v1 if time allows, otherwise v1.1) · **LATER** (after the API or after launch)
Size: **S** (≤ half a day) · **M** (1–2 days) · **L** (3+ days)

Status column: `todo` · `doing` · `done`

---

## 1. Setup and tooling

| Item                                                                                           | Pri   | Size | Status |
| ---------------------------------------------------------------------------------------------- | ----- | ---- | ------ |
| npm workspaces root, `.nvmrc` 22, `engines`                                                    | MUST  | S    | done   |
| Next 16 app, React 19, versions pinned, TS strict                                              | MUST  | S    | done   |
| `.gitignore`, `.editorconfig`, Prettier, ESLint flat config                                    | MUST  | S    | done   |
| vitest + Testing Library + jsdom                                                               | MUST  | S    | done   |
| Playwright + axe config (360/768/1440, light/dark, en/ar projects)                             | MUST  | M    | done   |
| Scripts: `dev`, `build`, `check`, `setup`, `package`, `build:release`                          | MUST  | M    | done   |
| `check-i18n` (key parity, `needsTranslation` strict in release)                                | MUST  | S    | done   |
| `check-leaks` (assistant names, lorem, example.com, placeholder phones, TODO rule)             | MUST  | S    | done   |
| `check-placeholders` (fails `build:release` while any remain)                                  | MUST  | S    | done   |
| `check-scss` (raw values, `!important`, IDs, tags, physical props, animated props, line count) | MUST  | M    | done   |
| `env.ts` + `.env.example`, zero secrets for demo, weak-secret refusal in prod                  | MUST  | S    | done   |
| Security headers + hash-based CSP, verified with static pages                                  | MUST  | M    | done   |
| `optimize-images` + `credits` scripts                                                          | MUST  | M    | done   |
| `package` script (buyer zip)                                                                   | MUST  | S    | done   |
| Lighthouse CI                                                                                  | LATER | M    | todo   |

## 2. Brand, tokens, fonts

| Item                                                                          | Pri  | Size | Status |
| ----------------------------------------------------------------------------- | ---- | ---- | ------ |
| `brand.config.ts` + zod validation                                            | MUST | S    | done   |
| SCSS abstracts: tokens, functions, mixins, `mq()`, z layers                   | MUST | M    | done   |
| Light / dark themes + ink scheme as custom properties                         | MUST | M    | done   |
| Missing dark values (surfaceSoft, border, accentHover) + status colours       | MUST | S    | done   |
| Contrast unit test over every text/background pair                            | MUST | S    | done   |
| No-flash theme script + toggle persistence                                    | MUST | S    | done   |
| Fonts via `next/font/local`: Fraunces (SOFT), Figtree, Readex Pro on /ar only | MUST | S    | done   |
| Favicon (cream smile on clay arch), app icons, manifest                       | MUST | S    | doing  |

## 3. Data layer

| Item                                                                                                 | Pri   | Size | Status |
| ---------------------------------------------------------------------------------------------------- | ----- | ---- | ------ |
| Repository interface + `getRepository()` (`DATA_SOURCE`)                                             | MUST  | S    | done   |
| Shared zod schemas (booking, contact, data request, entities)                                        | MUST  | M    | done   |
| demoRepo seed relative to today, deterministic                                                       | MUST  | M    | done   |
| Availability engine (hours, closures, practitioner days, booked, 8-week window, no same day) + tests | MUST  | L    | done   |
| Atomic check + insert in demo `createBooking`                                                        | MUST  | S    | done   |
| Booking tokens, cancel/reschedule rules (24h cutoff)                                                 | MUST  | M    | done   |
| Date utils in Africa/Casablanca + tests                                                              | MUST  | S    | done   |
| Content loader with zod parse at build                                                               | MUST  | M    | done   |
| Route handlers `/api/availability`, `/api/next-free`                                                 | MUST  | S    | done   |
| `apiRepo` against `apps/api`                                                                         | LATER | L    | todo   |

## 4. Shared kit (`/kit` shows all)

| Item                                                                                   | Pri  | Size | Status |
| -------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| Button, TextLink, Icon, Heading (accent word), Eyebrow                                 | MUST | M    | done   |
| SmileLine (underline, divider, edge, art, draw-in)                                     | MUST | M    | done   |
| Wordmark, Monogram                                                                     | MUST | S    | done   |
| Arch, Media                                                                            | MUST | M    | done   |
| Badge, Chip, RoundBadge, StatusPill                                                    | MUST | S    | done   |
| Card tones, Stat, Section, Container                                                   | MUST | S    | done   |
| Field, Input, Textarea, Checkbox, Toggle, Select, PhoneInput, CharCounter (all states) | MUST | M    | done   |
| Accordion, SegmentedList                                                               | MUST | S    | done   |
| BeforeAfter slider (pointer + keyboard + RTL)                                          | MUST | M    | done   |
| TimeBar, Reveal, Skeleton                                                              | MUST | M    | done   |
| Toast, SkipLink, VisuallyHidden                                                        | MUST | S    | done   |
| `/kit` page, hidden in production                                                      | MUST | M    | done   |

## 5. Global layout

| Item                                                                                          | Pri  | Size | Status |
| --------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| EmergencyBar with open-now / closed-now state                                                 | MUST | M    | done   |
| Header: wordmark, nav, active smile underline, language switch, theme toggle, Book            | MUST | M    | done   |
| PhoneMenu (focus trap, Book + Call pinned)                                                    | MUST | M    | done   |
| StickyPhoneBar after hero                                                                     | MUST | S    | done   |
| Footer: smile top edge, contact, hours, links, legal, languages, payment line, faint wordmark | MUST | M    | done   |
| CookieBanner (accept / reject / settings)                                                     | MUST | M    | done   |
| IntroLoader (once per session, skip, reduced motion off)                                      | MUST | M    | done   |
| Breadcrumbs                                                                                   | MUST | S    | done   |

## 6. Pages

| Item                                                                  | Pri  | Size | Status |
| --------------------------------------------------------------------- | ---- | ---- | ------ |
| Home: hero (calm., arch, round badge, smile edge)                     | MUST | L    | done   |
| Home: about statement + 4 stats                                       | MUST | M    | done   |
| Home: "What we do." bento (6 tiles)                                   | MUST | M    | done   |
| Home: first-visit band with time bar                                  | MUST | M    | done   |
| Home: before & after (2 sliders, switchable)                          | MUST | S    | done   |
| Home: team switcher                                                   | MUST | M    | done   |
| Home: testimonials (switchable)                                       | MUST | S    | done   |
| Home: clear plans (insurance card + durations table)                  | MUST | S    | done   |
| Home: visit card + booking peek (reasons, live times, toothache swap) | MUST | M    | done   |
| Home: FAQ preview                                                     | MUST | S    | done   |
| Screenshots 360/768/1440 × light/dark × LTR/RTL for home              | MUST | S    | done   |
| `/care`                                                               | MUST | M    | done   |
| `/care/[slug]` template (5 pages)                                     | MUST | L    | done   |
| `/care/emergencies` call-first                                        | MUST | M    | done   |
| `/team`                                                               | MUST | M    | done   |
| `/first-visit`                                                        | MUST | M    | done   |
| `/clinic`                                                             | MUST | M    | done   |
| `/faq` (groups, search, cost/insurance group)                         | MUST | M    | done   |
| `/contact`                                                            | MUST | S    | done   |
| `/legal`, `/privacy`                                                  | MUST | M    | done   |
| `/thank-you`, 404, 500                                                | MUST | S    | done   |

## 7. Forms and booking

| Item                                                                                                | Pri  | Size | Status |
| --------------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| BookingFlow (6 steps, back keeps choices, `?step=`)                                                 | MUST | L    | done   |
| MonthCalendar (free / full / closed / today / out of window, staggered fade)                        | MUST | M    | done   |
| SlotPicker (morning / afternoon)                                                                    | MUST | S    | done   |
| All booking states (loading, no days this month, slot taken, offline, busy, invalid phone, success) | MUST | M    | done   |
| `/book/confirmed` (smile draws, .ics, directions, manage link)                                      | MUST | M    | done   |
| `/appointment/[token]` (cancel, reschedule, inside 24h, expired, past)                              | MUST | M    | done   |
| ContactForm + thank-you                                                                             | MUST | S    | done   |
| DataRequestForm on `/privacy`                                                                       | MUST | S    | done   |
| Honeypot, timing check, per-IP limit on every form                                                  | MUST | S    | done   |
| E2E: booking on 360px in < 60s                                                                      | MUST | S    | done   |

## 8. SEO

| Item                                                                                                | Pri  | Size | Status |
| --------------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| Metadata builder (title ≤60, description ≤155, canonical, hreflang, OG) + length test               | MUST | M    | done   |
| OG images (arch + smile art, no faces) per locale                                                   | MUST | M    | todo   |
| JSON-LD: Dentist, FAQPage, BreadcrumbList, Person                                                   | MUST | M    | doing  |
| Sitemap + robots, noindex set (`/admin`, `/appointment/*`, `/book/confirmed`, `/kit`, `/thank-you`) | MUST | S    | todo   |

## 9. Translation

| Item                                                        | Pri    | Size | Status |
| ----------------------------------------------------------- | ------ | ---- | ------ |
| FR/AR keys present, marked `needsTranslation`               | MUST   | S    | done   |
| RTL pass on every page (icons, sliders, time bar, calendar) | MUST   | M    | done   |
| Native FR copy                                              | SHOULD | M    | todo   |
| Native AR copy                                              | SHOULD | M    | todo   |

## 10. Images

| Item                                                                          | Pri  | Size | Status |
| ----------------------------------------------------------------------------- | ---- | ---- | ------ |
| Pick free-licence photos (team, clinic, care tiles), owner approval per batch | MUST | M    | todo   |
| Before/after images (mouth close-ups, free licence)                           | MUST | S    | todo   |
| CREDITS complete                                                              | MUST | S    | todo   |

## 11. Admin dashboard (UI on demoRepo)

| Item                                                  | Pri    | Size | Status |
| ----------------------------------------------------- | ------ | ---- | ------ |
| AdminShell, demo staff session, role gating           | SHOULD | M    | todo   |
| Login / 2FA / first-login screens (UI only until API) | SHOULD | M    | todo   |
| Today                                                 | SHOULD | L    | todo   |
| Agenda (week/day, drag to reschedule)                 | SHOULD | L    | todo   |
| Appointments list + detail                            | SHOULD | M    | todo   |
| Schedule, Services                                    | SHOULD | M    | todo   |
| Messages, Data requests                               | SHOULD | M    | todo   |
| Team, Settings, Activity                              | SHOULD | M    | todo   |
| Real auth, sessions, TOTP (with API)                  | LATER  | L    | todo   |

## 12. Quality gates (per page phase)

| Item                                           | Pri  | Size | Status |
| ---------------------------------------------- | ---- | ---- | ------ |
| axe: 0 serious on every route                  | MUST | S    | done   |
| Lighthouse mobile: Perf/A11y/BP ≥95, SEO 100   | MUST | M    | todo   |
| LCP <2s, CLS <0.05, INP <200ms                 | MUST | M    | todo   |
| Home JS <150KB gzip                            | MUST | S    | done   |
| Visual check 360/768/1440, light/dark, LTR/RTL | MUST | M    | done   |

## 13. Open after the pages phase (differences from the page designs)

Found in the step 8 review: every page at 360 / 768 / 1440, light + dark, LTR + RTL.

| Item                                                                                                                                              | Pri    | Size | Status |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---- | ------ |
| Header is the light one from the approved home page; the page designs show a dark header                                                          | SHOULD | S    | todo   |
| Footer layout differs from the page designs (more columns: hours, map link, cookie settings)                                                      | SHOULD | S    | todo   |
| Inputs are white with a border; Contact design shows filled cream inputs                                                                          | SHOULD | S    | todo   |
| Privacy cookie switches are clay; design shows sage                                                                                               | SHOULD | S    | todo   |
| Legal "Legal notice" labels are small clay capitals; design shows plain grey text                                                                 | SHOULD | S    | todo   |
| Clinic hours: today's row shows times, not "Open until 19:00"; Contact hours card has no "Today" row                                              | SHOULD | S    | todo   |
| 500 card has no hours line (kept data-free on purpose)                                                                                            | SHOULD | S    | todo   |
| RTL with English copy: sentence punctuation sits on the left until real Arabic text replaces it                                                   | MUST   | M    | todo   |
| 404 / 500 arrive as an empty error shell the browser fills in (Next 16, `[locale]` root layout): blank without JS. Option: `global-not-found.tsx` | SHOULD | M    | todo   |
| Contact form needs JS to send (the 3-second check uses a start time set in the browser)                                                           | SHOULD | S    | todo   |
| Calendar file times use the machine's tz data (Casablanca shows UTC+0 in late December)                                                           | SHOULD | S    | todo   |
