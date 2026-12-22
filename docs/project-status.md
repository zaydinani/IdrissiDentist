# Project status: everything done so far, and what comes next

`template-dental` is an Altio Next.js template for **Cabinet Dentaire Dr. Idrissi**, a fictional
small dental clinic in central Tangier. It is a case study to sell as a template, not a real
client. Last updated: 2026-12-20.

Repository: https://github.com/zaydinani/IdrissiDentist (private). Everything is merged into
`main`.

---

## 1. The project in one paragraph

A calm, informational website for a small clinic: no prices, no offers, no ratings (Moroccan
dental ethics ban advertising). Visitors read about the care, meet the team, find the clinic and
book a visit online in 6 steps. Three languages (English, French, Arabic right to left), light
and dark themes, real photos with one warm look, and gentle motion everywhere. Staff run the
clinic from a dashboard with two-step sign-in, backed by a real API and database.

People in the demo: Dr. Salma Idrissi (general dentist, founder, Mon–Sat), Dr. Youssef Bennani
(orthodontist, Tue and Thu), Imane (dental assistant), Khadija (reception).

## 2. How it is built

| Part      | Choice                                                                                     |
| --------- | ------------------------------------------------------------------------------------------ |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict                            |
| Styling   | SCSS Modules + CSS custom properties (design tokens), no Tailwind                          |
| Languages | next-intl: `/en`, `/fr`, `/ar` (Arabic is right to left)                                   |
| Data      | One repository interface: `demoRepo` (demo data, no setup) or `apiRepo` (the clinic API)   |
| Back end  | `apps/api`: Express, Prisma, PostgreSQL 16, argon2id, sessions, TOTP two-step, roles       |
| Shared    | `packages/shared`: schemas, availability rules and dates used by both apps                 |
| Forms     | One zod schema shared by the browser and the server, spam trap, 3-second check, rate limit |
| Tests     | Vitest (unit), Playwright (browser, at 360 / 768 / 1440), axe (accessibility)              |
| Photos    | Pexels, graded by our image script, WebP at 640 / 960 / 1440 / 1920                        |
| Rules     | `CLAUDE.md` holds every binding rule; `docs/decisions.md` holds every decision (31 so far) |

## 3. What is done

### Round 1: setup (done)

- Tooling, design tokens (colours, type, spacing, radii, shadows, motion), contrast test that
  fails any text pair under WCAG AA.
- Data layer with the demo repository, page copy files per language, the hidden `/kit` page
  that shows every component.
- Security headers (CSP, HSTS, Referrer-Policy, Permissions-Policy), env validation.

### Round 2: global layout (done)

- Emergency bar, header with the smile-line nav underline, language switch, theme toggle.
- Phone menu, sticky Call / Book bar on phones, footer, cookie banner, intro loader.

### Round 3: home page (done)

- Built from the approved design `design/home-v2.html`: hero with the real next free day,
  about, care bento, first visit, before/after and testimonials (both switchable), team,
  clear plans, visit card, booking peek, FAQ.

### Round 4: every other public page (done)

- Care overview, one template for the 5 treatments, Emergencies (call-first, first-aid picker).
- Team, First visit, Clinic, FAQ (search, topics, deep links), Contact + Thank you.
- Booking in 6 steps (state in the URL), Booking received with a calendar file, Manage my
  appointment (move, cancel, locked inside 24 hours).
- Legal, Privacy (cookie switches, data request form), 404, 500.
- 19+ shared components added to `/kit`; SEO per page (titles, hreflang, JSON-LD).

### Round 5: photos and motion (done)

- **Photos:** 24 Pexels photos in every slot the designs have, one warm grade, one model per
  person, Dr. Idrissi cut out and breaking over the hero arch. Credits in `apps/web/CREDITS`,
  plan in `docs/images.md`. Slots without a place in the designs were left out on purpose.
- **Live opening status:** open / lunch / closing soon / closed with a countdown, computed in
  Tangier time from the real schedule, updated every minute. Shown in the emergency bar, hero,
  Clinic, Contact and Emergencies.
- **Motion:** headlines rise, arches wiggle in and lean with the scroll, photos reveal, the hero
  and footer smile lines breathe, numbers count up, magnetic buttons, card lift, booking steps
  slide, page cross-fades. Details in `docs/motion-plan.md`.
- **Extras:** paper grain, custom cursor, reading-progress smile, scroll-to-top arch, 404 smile
  flip, sticky phone bar that hides on scroll down, loader handoff.
- Everything stops with "reduce motion"; `/kit` has a switch to test it.

### Round 6: staff dashboard and back end (done)

- **API (`apps/api`):** staff sign-in with argon2id passwords and TOTP two-step (QR setup,
  backup codes, "trust this computer"), server sessions, CSRF and Origin checks, a lock after
  5 wrong passwords and a per-network limit on sign-in tries. Roles (owner, practitioner,
  reception) are checked on every route. Bookings check availability and save in one
  transaction. Phone bookings, moves, cancellations with a reason, status history, schedule,
  closures, services, settings, team invites, messages, data requests and an append-only
  activity log. Jobs for reminders and clean-up. Demo seed built around a pinned day.
- **Dashboard (`/[locale]/admin`), from the 14 designs:** Sign in, two-step code, first
  sign-in; Today, Agenda (click a free time to book, drag a visit to move it), Appointments
  list and detail, Schedule, Services, Messages, Data requests, Team, Settings and Activity.
  English, French and Arabic. Every screen has loading, empty, error and permission states.
- **The website in API mode:** with `DATA_SOURCE=api` the public site reads hours, closures,
  services, free times, bookings and the website switches from the API.
- Choices made along the way: `docs/decisions-dashboard.md`. Back-end work for later:
  `docs/finalBE.md`.

## 4. Quality, measured on 2026-12-20

- `npm run check` passes: types, lint, SCSS rules, translation parity, 145 unit tests.
- Public site, Playwright: 356 tests pass (1 phone-only test skips on purpose), with axe in light and dark, English and
  Arabic, at 360, 768 and 1440.
- API: 71 tests on a real Postgres database (`npm run test:api`).
- Dashboard, Playwright (`npm run e2e:admin`): 18 tests (sign-in with two-step, Today,
  phone booking, drag-move, cancel, roles, invite → first sign-in, website ↔ desk, FR/AR),
  axe with 0 serious issues on every screen, plus screenshots at 1280 and 1024 in English and
  Arabic.

- **Lighthouse on the dashboard** (desktop profile, signed in as the owner, production build,
  local; Performance / Accessibility / Best practices / SEO). SEO is 60 on purpose: the
  dashboard tells search engines not to index it.

| Screen       | Scores               | LCP   | CLS   | TBT    |
| ------------ | -------------------- | ----- | ----- | ------ |
| Sign in      | 100 / 100 / 100 / 60 | 0.3 s | 0     | 0 ms   |
| Today        | 94 / 100 / 100 / 60  | 1.2 s | 0     | 160 ms |
| Agenda       | 100 / 100 / 100 / 60 | 0.3 s | 0.008 | 0 ms   |
| Appointments | 100 / 100 / 100 / 60 | 0.2 s | 0.001 | 0 ms   |
| Messages     | 98 / 100 / 100 / 60  | 1.1 s | 0.001 | 0 ms   |
| Schedule     | 100 / 100 / 100 / 60 | 0.3 s | 0     | 0 ms   |

The next table is the public site (Lighthouse mobile), measured on 2026-12-19.

- **Lighthouse mobile** (production build, local; scores are Performance / Accessibility /
  Best practices / SEO):

| Page                   | Scores               | LCP   | CLS   | TBT    |
| ---------------------- | -------------------- | ----- | ----- | ------ |
| `/en`                  | 95 / 100 / 100 / 100 | 1.2 s | 0     | 210 ms |
| `/en/care`             | 99 / 100 / 100 / 100 | 1.2 s | 0     | 70 ms  |
| `/en/care/check-ups`   | 97 / 100 / 100 / 100 | 1.2 s | 0     | 130 ms |
| `/en/care/emergencies` | 99 / 100 / 100 / 100 | 1.2 s | 0     | 100 ms |
| `/en/team`             | 99 / 100 / 100 / 100 | 1.2 s | 0     | 80 ms  |
| `/en/first-visit`      | 99 / 100 / 100 / 100 | 1.2 s | 0     | 90 ms  |
| `/en/clinic`           | 98 / 100 / 100 / 100 | 1.9 s | 0     | 110 ms |
| `/en/faq`              | 97 / 100 / 100 / 100 | 1.2 s | 0     | 180 ms |
| `/en/contact`          | 98 / 100 / 96 / 100  | 1.2 s | 0     | 170 ms |
| `/en/book`             | 98 / 100 / 96 / 100  | 1.1 s | 0     | 140 ms |
| `/en/legal`            | 98 / 100 / 100 / 100 | 1.1 s | 0     | 130 ms |
| `/en/privacy`          | 98 / 100 / 96 / 100  | 1.2 s | 0     | 130 ms |
| `/ar`                  | 95 / 100 / 100 / 100 | 1.2 s | 0.003 | 200 ms |
| `/fr`                  | 98 / 100 / 100 / 100 | 1.2 s | 0     | 130 ms |

Targets (Performance, Accessibility, Best practices ≥95, SEO 100) are met on every page.

Notes on the measurement:

- Lighthouse cannot trace a page sent with `Cross-Origin-Opener-Policy` (Chrome switches
  process on load). It was run through a local proxy that removed only that header; the
  header stays on in the real site.
- Best practices is 96 on the three form pages: React puts a temporary `javascript:` action on
  forms until the page is interactive, and our CSP reports it. Harmless; noted, not changed.
- Lighthouse was installed in a temporary folder outside the project, not added to it.

## 5. What is not done yet

| Item                   | Notes                                                                                                                                                           |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| French and Arabic text | Still copies of the English, flagged `needsTranslation`. Some Arabic headlines show their words in the wrong order until real Arabic replaces them              |
| Real clinic details    | The demo uses invented but believable Tangier details (D-33). A buyer replaces them in `brand.config.ts`, the Legal and Privacy copy and the dashboard Settings |
| Real photos            | All demo photos are `placeholder: true`; a buyer replaces them                                                                                                  |
| Map                    | A tinted frame with an OpenStreetMap link (no map script before cookie consent)                                                                                 |
| SEO extras             | Sitemap, robots, social preview images, `Person` JSON-LD                                                                                                        |
| Hosting and email      | The API runs locally; real email (Resend) and WhatsApp sending, hosting and backups are in `docs/finalBE.md`                                                    |
| Dashboard on phones    | Built and tested at 1024 and up; a phone layout is on the LATER list                                                                                            |
| Housekeeping           | Stray screenshot folders in `C:\screenshots\` from earlier runs can be deleted                                                                                  |

## 6. What comes next

1. Owner review of the dashboard and back end.
2. SEO extras (sitemap, robots, social images, `Person` JSON-LD).
3. French and Arabic translations of the website copy (the dashboard is already translated).
4. Hosting, real email and the LATER list in `docs/finalBE.md`.

## 7. Where to find things

| What                                     | Where                                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| Rules for every session                  | `CLAUDE.md`                                                                       |
| How to run it                            | `README.md`                                                                       |
| Decisions                                | `docs/decisions.md`, `docs/decisions-dashboard.md`                                |
| Back-end LATER list                      | `docs/finalBE.md`                                                                 |
| Backlog and differences from the designs | `docs/finalFE.md`                                                                 |
| Photo plan and credits                   | `docs/images.md`, `apps/web/CREDITS`                                              |
| Motion                                   | `docs/motion-plan.md`                                                             |
| Change history                           | `CHANGELOG.md`                                                                    |
| Code plan                                | `roadmap/00-code-plan.md`                                                         |
| Designs                                  | `design/`                                                                         |
| Review screenshots                       | `npm run screenshots -w apps/web` (writes to `apps/web/screenshots/`, not in git) |
