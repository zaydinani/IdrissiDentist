# Changelog

All notable changes to `template-dental`. Format: [Keep a Changelog](https://keepachangelog.com),
versions follow semantic versioning.

## [Unreleased]

### Added

- The staff dashboard works on phones and small tablets: every screen fits 390px with no sideways
  scrolling (EN and AR), Team shows one card per person, Schedule puts the times under each day,
  the Agenda opens on one day on a phone, and Appointments shows cards up to 1024px. Tested at
  390 and 768 with axe.
- Real backend round: the API now serves REST under `/api/v1` with one error shape
  (`{ error: { code, message, fields? } }`, refusals as 409), new public endpoints
  (`/status`, `/services`, `/practitioners`, `/settings`, `/availability/days|times`,
  `/appointments/:token/reschedule` and `/ics`) and `docs/api.md`.
- Patient emails (booking received, confirmed, moved, cancelled) and invites in EN/FR/AR through
  an outbox written in the same transaction, sent by `npm run jobs -- outbox` with retries.
  Visit actions in the dashboard return a pre-filled WhatsApp link in the patient's language.
- Two-step codes are accepted once; the database refuses overlapping open visits per dentist
  (exclusion constraint) behind the booking lock.
- `npm run dev` starts the API and the website together; `api:test`; `apps/api/Dockerfile`.
- API tests for security headers, CORS, body size, rate limits, log masking, code reuse,
  10 parallel bookings, the outbox and the public endpoints (97 tests).

- More life in the motion: arches swing with the scroll and wobble back like soft rubber
  (a spring, transform only), and wobble when hovered or tapped; their entrance wiggle is
  bigger. The home team list slides the new photo in over the old one and a clay marker
  glides to the chosen name. FAQ answers slide down out of their question while the
  questions below glide (FLIP, transform/opacity only). Every icon moves its own way on
  hover (phones ring, pins bounce, clocks tick, arrows nudge) and pops in with its block.
- Fixed bottom-corner buttons on every public page: back to top (after the first screen)
  and a clay contact arch that opens Call and WhatsApp on hover or tap. Not on booking pages.

### Fixed

- The small arch in the home "About the clinic" sentence had its round top cut off.

- Full French and Arabic website: every page, the interface strings, the demo data (treatments,
  team, holidays, testimonials) and photo descriptions now have native FR and AR text, with
  Arabic plurals. District and city names are localized (`brand.address.names`). The strict
  translation check (`build:release`) now passes.
- Clinic map: `npm run map` builds a warm-toned static map of the clinic street from
  OpenStreetMap, with a clay pin and the OpenStreetMap credit. Shown on Clinic and Contact.

### Changed

- Demo clinic details: every `[bracketed]` placeholder now holds a believable Tangier detail
  (Immeuble Al Andalous, 48 Boulevard Pasteur; phones, email, registration numbers, CNDP number, transport, retention periods),
  so the demo reads like a real clinic. The legal and privacy template notices are behind the
  new `features.showTemplateNotices` switch (off in the demo).

### Added

- Clinic API (`apps/api`): Express + Prisma + Postgres 16. Staff sign-in with argon2id
  passwords, TOTP two-step (QR setup, backup codes, trusted computers), server sessions, CSRF
  and Origin checks, lockout after 5 wrong passwords; roles (owner, practitioner, reception)
  enforced on every route; bookings with an atomic availability check, status history,
  phone bookings, moves and cancellations with a reason; schedule, closures, services,
  settings, team invites, messages, data requests (export, typed-confirmation delete) and an
  append-only activity log; jobs for reminders, message clean-up, retention and log purge;
  demo seed relative to a pinned day; 71 API tests on a real Postgres database.
- Staff dashboard (`/[locale]/admin`) from the 14 designs: Sign in, two-step code, first
  sign-in with two-step setup; Today, Agenda (week/day, click a free time to book, drag to
  move with a confirm), Appointments list and detail, Schedule, Services, Messages, Data
  requests, Team, Settings (autosave) and Activity. Skeletons, smile-line empty states,
  errors, toasts and a permission screen on every screen. English, French and Arabic (RTL).
- `packages/shared`: one set of zod schemas, availability rules and time-zone helpers for
  both apps.
- `DATA_SOURCE=api`: the public site reads hours, closures, services, free times, bookings,
  manage links and the website switches from the API; staff changes show within ~30 s.
- Dashboard e2e suite (`npm run e2e:admin`): API + site in API mode on their own database,
  pinned to a Tuesday morning; flows, roles, patient side, FR/AR and axe on every screen.
- `docs/decisions-dashboard.md` (choices made while building) and `docs/finalBE.md` (LATER).
- `docs/project-status.md`: what is done, measured quality, what is left and what comes next.
- Photos in every designed slot (24 Pexels photos, one warm grade, one model per person),
  Dr. Idrissi cut out and breaking over the hero arch with a clay shadow, credits in CREDITS.
- Live opening status wherever the hours appear (emergency bar from tablets up, hero, Clinic
  table with a countdown on today, Contact, Emergencies): one pure `getOpeningStatus`
  computed in Africa/Casablanca, minute-aligned updates that pause in hidden tabs, FR/AR
  wording with plurals, 21 unit tests (lunch, Saturday, holidays, Ramadan offset, other time
  zones).
- Motion: headlines rise line by line with the clay word last and its smile drawing; arches
  wiggle in with a stagger, lean with the scroll, lift and zoom on hover, drift inside their
  frame, and photos arrive through a cream panel; hero and footer edges breathe (the footer
  draws first); numbers count up; magnetic primary buttons, press-in, sliding arrows; card
  lift; smooth FAQ open; turning ring on the next-free badge; pulsing open dot; booking steps
  slide by direction, calendar days fade in, the chosen time pops; cross-fade between pages
  and the care photo morphing into the treatment hero (React view transitions).
- Extras: paper grain, desktop custom cursor ("Drag" over the before/after slider), reading
  progress smile on Care/Legal/Privacy, scroll-to-top arch, 404 smile that turns into a real
  smile, sticky phone bar that hides while scrolling down, loader handoff to the hero.
- Loop guard (loops run only on screen, in visible tabs, two at most), reduced-motion switch
  in `/kit`, motion e2e tests (stagger, lean, count-up, loops, reduced motion, kit switch).

- Global layout: emergency bar with live open/closed state, header (wordmark, nav with
  smile underline, EN · FR · ع switch that keeps the page, theme toggle, Book), phone menu
  (native modal dialog), sticky Call / Book bar on phones, footer (mirrored smile edge,
  hours from the repository, contact, links, payment line, watermark), cookie banner
  (first-party consent cookie, settings, reopen from footer), intro loader (first visit
  per session, Skip, off with reduced motion), breadcrumbs.
- Home page, all sections from the approved design: hero with the real next free day,
  about statement, care bento with a live open/closed tile, first-visit band, before/after
  pair and testimonials (both switchable), team switcher, clear plans, visit card with
  today's hours, booking peek (next free times per reason from the repository, toothache
  sends to the phone), FAQ preview. Home e2e tests incl. axe in light/dark, EN/AR.
- Shared page parts in `/kit`: page hero, CTA band, next-free-times band, call card,
  red-flag box, hours table, FAQ list (deep links `/faq#id`), stat grid, numbered list,
  timeline, timed steps, fact grid, check list, date badge, chip group, team strip, dentist
  profile, photo mosaic, info rows, step bar, appointment card, cookie table.
- Care overview, one treatment template for the 5 treatments (quick facts, timed steps,
  visit-length table, FAQ, next free times), call-first Emergencies with a first-aid picker.
- Team, First visit, Clinic (hours with today marked, `Dentist` JSON-LD), FAQ (search,
  topics, `FAQPage` JSON-LD).
- Contact form (one zod schema client + server, honeypot, 3-second check, per-IP limit)
  and Thank you.
- Booking in 6 steps with the state in the URL (treatment, dentist, keyboard month
  calendar, time, details, review), Booking received with an `.ics` download, Manage my
  appointment (move, cancel, locked inside 24 hours, invalid / cancelled / past states).
- Legal (sticky contents, template notice), Privacy (cookie switches that share the
  banner's consent cookie, data request form with a reference), 404 with the flipped smile
  line, 500 with a Call / WhatsApp card.
- Cleaning as a 7th bookable service; public booking references (IDR-YYMM-NNNN).
- `build:release` also fails on `[bracketed]` copy and unfilled photo slots.
- E2E tests for every page (318 at 360 / 768 / 1440, axe in light/dark, EN/AR), including a
  full booking, the toothache block, reschedule, cancel and the 24-hour lock.
- `npm run screenshots`: full-page captures at 360/768/1440 × light/dark × LTR/RTL.
- Readex Pro (Arabic) font, loaded on /ar only.
- Layout e2e tests: language switch, emergency bar, intro once per session, cookie choice,
  phone menu focus handling.

### Fixed

- Booking details: two quick changes before a re-render could undo each other (the phone
  number emptied by typing the note). Each field now updates from the latest values; the same
  fix for the invite form, the service editor and the work-day switches.
- Browser tests: axe waits for entrance animations to end, booking flows get 60 s, the date
  pick retries while a month swaps in, and the test server turns on the hidden /kit page.
- The sign-in rate limit no longer counts session checks. Every dashboard page checks the
  session, so 30 page loads sent the whole desk back to sign-in. Now only password, code and
  invite attempts count (`AUTH_RATE_LIMIT`, default 30 per IP per 10 minutes), and a 429 says
  "too many tries" instead of "wrong password".
- Today: the "…" menu opened under the next row and its items couldn't be clicked.
- Moving and cancelling a visit now confirm with a short message.
- Drawn smile lines (sign-in art, empty states) never appeared in the dashboard.
- Faded text on cancelled visits, switched-off accounts and the in-the-chair block failed
  contrast; they use the muted colour now. Agenda blocks are named by their visible text.
- The permission screen has a real page heading.
- Team fits its card at 1280; Appointments lists today and upcoming visits first; the
  password meter stays neutral until something is typed; dashboard switches are sage.
- Page tops start their entrance on first paint instead of waiting for scripts (better LCP).
- The phone emergency bar no longer re-wraps when the web font arrives, and /book holds the
  space of the booking flow while it loads (layout shift under 0.05 on every page; /ar was
  0.15).
- The hero cut-out no longer shows the photo-frame tint behind it.
- /book sends its first step in the first HTML (no loading placeholder), Clinic loads its
  page-top photos right away, and FAQ and Privacy no longer skip a heading level
  (Lighthouse mobile ≥95 on every key page).

- The header toggle reapplies the saved theme on 404 and 500, which Next sends without the
  head script.
- Home now carries the `Dentist` JSON-LD.
- `/favicon.ico` requests return a plain 404 instead of an error.

### Changed

- FR/AR page copy is a spread of the English source (still flagged `needsTranslation`).
- Header logo link name now starts with the visible wordmark text (WCAG 2.5.3).

- `brand.config.ts` is plain typed data; its zod schema lives in `lib/brand/schema.ts`
  and runs on the server, so zod no longer ships to the browser.

- Planning: code plan (`roadmap/00-code-plan.md`), front-end backlog (`docs/finalFE.md`),
  decisions log (`docs/decisions.md`), source briefs and the approved home design.
- npm workspaces with `apps/web` on Next.js 16.5.3, React 19.3.1, TypeScript 6.0.3 strict.
- Tooling: ESLint flat config, Prettier, vitest + Testing Library, Playwright + axe, custom
  SCSS rule checker, i18n parity check, placeholder check, leak check.
- Scripts: `setup`, `dev`, `build`, `check`, `e2e`, `leaks`, `images`, `credits`,
  `build:release`, `package`.
- Zod-validated environment (`src/env.ts`), demo runs with zero secrets.
- Security headers: CSP (interim policy, see D-12), HSTS in production, Referrer-Policy,
  Permissions-Policy, X-Frame-Options, no `x-powered-by`; SRI on all script files.
- `brand.config.ts` with feature switches (`showBeforeAfter`, `showTestimonials`,
  `introLoader`).
- Design tokens in SCSS (light, dark, ink, clay, sage, sand schemes) with helpers and mixins;
  no-flash theme script.
- Self-hosted Fraunces and Figtree via `next/font/local`.
- next-intl routing for `/en`, `/fr`, `/ar` (RTL) with typed messages.
- Data layer: repository interface, shared zod schemas, availability engine, deterministic
  demo repository with atomic booking, Casablanca time helpers.
- Shared kit: Button, TextLink, Icon, Heading, Eyebrow, SmileLine, Wordmark, Monogram, Arch,
  Media, Badge, Chip, RoundBadge, Card, Stat, StatusPill, Skeleton, Accordion, TimeBar,
  BeforeAfter, Toast, Field, Input, Textarea, Checkbox, Toggle, Select, Reveal, SkipLink,
  VisuallyHidden, Container, Section, ThemeToggle; hidden `/kit` page.
- Holding home page, localized 404 and error pages, favicon.
- Handoff docs: `CLAUDE.md`, `CONTRIBUTING.md`, `README.md`.
