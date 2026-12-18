# finalFE — Front-end backlog

Project: `template-dental` — Cabinet Dentaire Dr. Idrissi
Date: 2026-12-18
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
| `check-placeholders` (fails `build:release` while any remain)                                  | MUST  | S    | todo   |
| `check-scss` (raw values, `!important`, IDs, tags, physical props, animated props, line count) | MUST  | M    | todo   |
| `env.ts` + `.env.example`, zero secrets for demo, weak-secret refusal in prod                  | MUST  | S    | todo   |
| Security headers + hash-based CSP, verified with static pages                                  | MUST  | M    | todo   |
| `optimize-images` + `credits` scripts                                                          | MUST  | M    | todo   |
| `package` script (buyer zip)                                                                   | MUST  | S    | todo   |
| Lighthouse CI                                                                                  | LATER | M    | todo   |

## 2. Brand, tokens, fonts

| Item                                                                          | Pri  | Size | Status |
| ----------------------------------------------------------------------------- | ---- | ---- | ------ |
| `brand.config.ts` + zod validation                                            | MUST | S    | todo   |
| SCSS abstracts: tokens, functions, mixins, `mq()`, z layers                   | MUST | M    | todo   |
| Light / dark themes + ink scheme as custom properties                         | MUST | M    | todo   |
| Missing dark values (surfaceSoft, border, accentHover) + status colours       | MUST | S    | todo   |
| Contrast unit test over every text/background pair                            | MUST | S    | todo   |
| No-flash theme script + toggle persistence                                    | MUST | S    | todo   |
| Fonts via `next/font/local`: Fraunces (SOFT), Figtree, Readex Pro on /ar only | MUST | S    | todo   |
| Favicon (cream smile on clay arch), app icons, manifest                       | MUST | S    | todo   |

## 3. Data layer

| Item                                                                                                 | Pri   | Size | Status |
| ---------------------------------------------------------------------------------------------------- | ----- | ---- | ------ |
| Repository interface + `getRepository()` (`DATA_SOURCE`)                                             | MUST  | S    | todo   |
| Shared zod schemas (booking, contact, data request, entities)                                        | MUST  | M    | todo   |
| demoRepo seed relative to today, deterministic                                                       | MUST  | M    | todo   |
| Availability engine (hours, closures, practitioner days, booked, 8-week window, no same day) + tests | MUST  | L    | todo   |
| Atomic check + insert in demo `createBooking`                                                        | MUST  | S    | todo   |
| Booking tokens, cancel/reschedule rules (24h cutoff)                                                 | MUST  | M    | todo   |
| Date utils in Africa/Casablanca + tests                                                              | MUST  | S    | todo   |
| Content loader with zod parse at build                                                               | MUST  | M    | todo   |
| Route handlers `/api/availability`, `/api/next-free`                                                 | MUST  | S    | todo   |
| `apiRepo` against `apps/api`                                                                         | LATER | L    | todo   |

## 4. Shared kit (`/kit` shows all)

| Item                                                                                   | Pri  | Size | Status |
| -------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| Button, TextLink, Icon, Heading (accent word), Eyebrow                                 | MUST | M    | todo   |
| SmileLine (underline, divider, edge, art, draw-in)                                     | MUST | M    | todo   |
| Wordmark, Monogram                                                                     | MUST | S    | todo   |
| Arch, Media                                                                            | MUST | M    | todo   |
| Badge, Chip, RoundBadge, StatusPill                                                    | MUST | S    | todo   |
| Card tones, Stat, Section, Container                                                   | MUST | S    | todo   |
| Field, Input, Textarea, Checkbox, Toggle, Select, PhoneInput, CharCounter (all states) | MUST | M    | todo   |
| Accordion, SegmentedList                                                               | MUST | S    | todo   |
| BeforeAfter slider (pointer + keyboard + RTL)                                          | MUST | M    | todo   |
| TimeBar, Reveal, Skeleton                                                              | MUST | M    | todo   |
| Toast, SkipLink, VisuallyHidden                                                        | MUST | S    | todo   |
| `/kit` page, hidden in production                                                      | MUST | M    | todo   |

## 5. Global layout

| Item                                                                                          | Pri  | Size | Status |
| --------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| EmergencyBar with open-now / closed-now state                                                 | MUST | M    | todo   |
| Header: wordmark, nav, active smile underline, language switch, theme toggle, Book            | MUST | M    | todo   |
| PhoneMenu (focus trap, Book + Call pinned)                                                    | MUST | M    | todo   |
| StickyPhoneBar after hero                                                                     | MUST | S    | todo   |
| Footer: smile top edge, contact, hours, links, legal, languages, payment line, faint wordmark | MUST | M    | todo   |
| CookieBanner (accept / reject / settings)                                                     | MUST | M    | todo   |
| IntroLoader (once per session, skip, reduced motion off)                                      | MUST | M    | todo   |
| Breadcrumbs                                                                                   | MUST | S    | todo   |

## 6. Pages

| Item                                                                  | Pri  | Size | Status |
| --------------------------------------------------------------------- | ---- | ---- | ------ |
| Home: hero (calm., arch, round badge, smile edge)                     | MUST | L    | todo   |
| Home: about statement + 4 stats                                       | MUST | M    | todo   |
| Home: "What we do." bento (6 tiles)                                   | MUST | M    | todo   |
| Home: first-visit band with time bar                                  | MUST | M    | todo   |
| Home: before & after (2 sliders, switchable)                          | MUST | S    | todo   |
| Home: team switcher                                                   | MUST | M    | todo   |
| Home: testimonials (switchable)                                       | MUST | S    | todo   |
| Home: clear plans (insurance card + durations table)                  | MUST | S    | todo   |
| Home: visit card + booking peek (reasons, live times, toothache swap) | MUST | M    | todo   |
| Home: FAQ preview                                                     | MUST | S    | todo   |
| Screenshots 360/768/1440 × light/dark × LTR/RTL for home              | MUST | S    | todo   |
| `/care`                                                               | MUST | M    | todo   |
| `/care/[slug]` template (5 pages)                                     | MUST | L    | todo   |
| `/care/emergencies` call-first                                        | MUST | M    | todo   |
| `/team`                                                               | MUST | M    | todo   |
| `/first-visit`                                                        | MUST | M    | todo   |
| `/clinic`                                                             | MUST | M    | todo   |
| `/faq` (groups, search, cost/insurance group)                         | MUST | M    | todo   |
| `/contact`                                                            | MUST | S    | todo   |
| `/legal`, `/privacy`                                                  | MUST | M    | todo   |
| `/thank-you`, 404, 500                                                | MUST | S    | todo   |

## 7. Forms and booking

| Item                                                                                                | Pri  | Size | Status |
| --------------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| BookingFlow (6 steps, back keeps choices, `?step=`)                                                 | MUST | L    | todo   |
| MonthCalendar (free / full / closed / today / out of window, staggered fade)                        | MUST | M    | todo   |
| SlotPicker (morning / afternoon)                                                                    | MUST | S    | todo   |
| All booking states (loading, no days this month, slot taken, offline, busy, invalid phone, success) | MUST | M    | todo   |
| `/book/confirmed` (smile draws, .ics, directions, manage link)                                      | MUST | M    | todo   |
| `/appointment/[token]` (cancel, reschedule, inside 24h, expired, past)                              | MUST | M    | todo   |
| ContactForm + thank-you                                                                             | MUST | S    | todo   |
| DataRequestForm on `/privacy`                                                                       | MUST | S    | todo   |
| Honeypot, timing check, per-IP limit on every form                                                  | MUST | S    | todo   |
| E2E: booking on 360px in < 60s                                                                      | MUST | S    | todo   |

## 8. SEO

| Item                                                                                                | Pri  | Size | Status |
| --------------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| Metadata builder (title ≤60, description ≤155, canonical, hreflang, OG) + length test               | MUST | M    | todo   |
| OG images (arch + smile art, no faces) per locale                                                   | MUST | M    | todo   |
| JSON-LD: Dentist, FAQPage, BreadcrumbList, Person                                                   | MUST | M    | todo   |
| Sitemap + robots, noindex set (`/admin`, `/appointment/*`, `/book/confirmed`, `/kit`, `/thank-you`) | MUST | S    | todo   |

## 9. Translation

| Item                                                        | Pri    | Size | Status |
| ----------------------------------------------------------- | ------ | ---- | ------ |
| FR/AR keys present, marked `needsTranslation`               | MUST   | S    | todo   |
| RTL pass on every page (icons, sliders, time bar, calendar) | MUST   | M    | todo   |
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
| axe: 0 serious on every route                  | MUST | S    | todo   |
| Lighthouse mobile: Perf/A11y/BP ≥95, SEO 100   | MUST | M    | todo   |
| LCP <2s, CLS <0.05, INP <200ms                 | MUST | M    | todo   |
| Home JS <150KB gzip                            | MUST | S    | todo   |
| Visual check 360/768/1440, light/dark, LTR/RTL | MUST | M    | todo   |
