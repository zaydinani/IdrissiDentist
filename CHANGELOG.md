# Changelog

All notable changes to `template-dental`. Format: [Keep a Changelog](https://keepachangelog.com),
versions follow semantic versioning.

## [Unreleased]

### Added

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
