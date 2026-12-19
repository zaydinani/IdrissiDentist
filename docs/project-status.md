# Project status: everything done so far, and what comes next

`template-dental` is an Altio Next.js template for **Cabinet Dentaire Dr. Idrissi**, a fictional
small dental clinic in central Tangier. It is a case study to sell as a template, not a real
client. Last updated: 2026-12-19.

Repository: https://github.com/zaydinani/IdrissiDentist (private). Everything is merged into
`main`.

---

## 1. The project in one paragraph

A calm, informational website for a small clinic: no prices, no offers, no ratings (Moroccan
dental ethics ban advertising). Visitors read about the care, meet the team, find the clinic and
book a visit online in 6 steps. Three languages (English, French, Arabic right to left), light
and dark themes, real photos with one warm look, and gentle motion everywhere. An admin
dashboard and a real back end come later.

People in the demo: Dr. Salma Idrissi (general dentist, founder, Mon–Sat), Dr. Youssef Bennani
(orthodontist, Tue and Thu), Imane (dental assistant), Khadija (reception).

## 2. How it is built

| Part      | Choice                                                                                     |
| --------- | ------------------------------------------------------------------------------------------ |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict                            |
| Styling   | SCSS Modules + CSS custom properties (design tokens), no Tailwind                          |
| Languages | next-intl: `/en`, `/fr`, `/ar` (Arabic is right to left)                                   |
| Data      | One repository interface. Today it is `demoRepo` (demo data in memory); later an API       |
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

## 4. Quality, measured on 2026-12-19

- `npm run check` passes: types, lint, SCSS rules, translation parity, 131 unit tests.
- Playwright: all browser tests pass (348 on the last full run), with axe in light and dark,
  English and Arabic, at 360, 768 and 1440.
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

| Item                   | Notes                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| French and Arabic text | Still copies of the English, flagged `needsTranslation`. Some Arabic headlines show their words in the wrong order until real Arabic replaces them                             |
| Real clinic details    | `[Bracketed]` placeholders (address, registration and CNDP numbers, retention periods); `build:release` fails until replaced                                                   |
| Real photos            | All demo photos are `placeholder: true`; a buyer replaces them                                                                                                                 |
| Map                    | A tinted frame with an OpenStreetMap link (no map script before cookie consent)                                                                                                |
| SEO extras             | Sitemap, robots, social preview images, `Person` JSON-LD                                                                                                                       |
| Admin dashboard        | Login with 2FA, Today, Agenda, Appointments, Schedule, Services, Messages, Data requests, Team, Settings, Activity; EN/FR/AR; its calmer motion and staff avatars come with it |
| Back end (`apps/api`)  | Express + Prisma + PostgreSQL, sessions, TOTP 2FA, email; replaces `demoRepo`                                                                                                  |
| Housekeeping           | Stray screenshot folders in `C:\screenshots\` from earlier runs can be deleted                                                                                                 |

## 6. What comes next

1. Owner review of the photos and motion round.
2. SEO extras (sitemap, robots, social images, `Person` JSON-LD).
3. French and Arabic translations.
4. Admin dashboard on the demo repository.
5. The API, then switch `DATA_SOURCE` from `demo` to `api`.

## 7. Where to find things

| What                                     | Where                                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| Rules for every session                  | `CLAUDE.md`                                                                       |
| How to run it                            | `README.md`                                                                       |
| Decisions                                | `docs/decisions.md`                                                               |
| Backlog and differences from the designs | `docs/finalFE.md`                                                                 |
| Photo plan and credits                   | `docs/images.md`, `apps/web/CREDITS`                                              |
| Motion                                   | `docs/motion-plan.md`                                                             |
| Change history                           | `CHANGELOG.md`                                                                    |
| Code plan                                | `roadmap/00-code-plan.md`                                                         |
| Designs                                  | `design/`                                                                         |
| Review screenshots                       | `npm run screenshots -w apps/web` (writes to `apps/web/screenshots/`, not in git) |
