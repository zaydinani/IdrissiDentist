# CLAUDE.md — rules for every session on this repo

Project: `template-dental` — Cabinet Dentaire Dr. Idrissi, a FICTIONAL small dental clinic in
central Tangier. An Altio Next.js template (case study, not a real client). Altio designs and
sells templates; every template follows the Altio Template Playbook. Everything below is binding.

Read first, every session: `README.md` (status + how to run), `docs/decisions.md` (open and
closed decisions), `roadmap/00-code-plan.md` (the plan), `docs/finalFE.md` (backlog).
Source of truth for content: `roadmap/01`, `02`, `02b`, `03`. Approved home design:
`design/home-v2.html` (match it closely).

## Working agreement

- Work in the order of the brief; **STOP and wait for the owner's OK at every STOP**.
- Open decisions are **asked, never decided alone**. If something forces a change to an
  approved decision, implement the least-risk interim, mark it OPEN in `docs/decisions.md`,
  and ask at the next STOP.
- **No new dependency without asking first.**
- **No assistant or tool attribution anywhere**: commits (no co-author trailers), code,
  comments, docs, credits.
- Branch per area: `feat/<area>-<name>`. One purpose per commit/PR. Conventional commits,
  ≤72 chars, imperative (`feat(kit): add before/after slider`).
- Run `npm run check` after each phase; it must pass before committing a phase.
- People: Dr. Salma Idrissi (general dentist, founder, Mon–Sat), Dr. Youssef Bennani
  (orthodontist, Tue & Thu), Imane (dental assistant), Khadija (reception).

## Hard rules for this template

- **Informational, never promotional** (Moroccan dental ethics ban advertising): no prices
  anywhere, no offers, no discounts, no countdowns or fake urgency, no star ratings, no "best
  dentist" claims. Honest urgency only, from real data (e.g. "Next free day: Tue 16" from the
  calendar via the repository).
- Before/after slider and testimonials exist but switch off in `brand.config.ts`
  (`features.showBeforeAfter`, `features.showTestimonials`). All demo testimonials,
  before/after images and people photos are `placeholder: true`; `build:release` FAILS while any
  remain.
- Booking: treatment → practitioner (or "first available") → free day on a month calendar →
  time → details → confirm. Name + phone required, email optional, optional note (max 300
  chars, "don't share medical details"), consent checkbox. Online cancel/reschedule only until
  24h before; after that "please call". Window: 8 weeks. No same-day online slots: emergencies =
  "Toothache? Call now" + WhatsApp. No online payment (pay at the clinic). Collect the minimum.
- Statuses: `pending, confirmed, active, completed, cancelled, no_show`. Availability check +
  insert happen atomically (demoRepo: one synchronous section; API: one DB transaction).
- Copy voice: calm, direct, specific, short active sentences, numbers over adjectives; buttons
  are verbs ("Book a visit", "Call the clinic").
- Banned words: revolutionary, game-changing, seamless, unlock, supercharge, best, painless,
  perfect smile, offer, promo, limited, cheap, luxury.
- Languages: EN (source), FR, AR (RTL from day one). Public site AND dashboard in all three.
  English slugs in every language.

## Locked stack

- One repo, **npm workspaces** (not pnpm/yarn), Node ≥22.12 (`.nvmrc`).
- `apps/web`: Next.js 16 App Router + Turbopack + React 19, versions **pinned** (exact). Read
  `node_modules/next/dist/docs` before writing Next 16 code: `params`/`searchParams` are
  Promises, `proxy.ts` replaces middleware, `next lint` is gone (ESLint CLI), route types come
  from `next typegen` (`PageProps<"/[locale]">`, `LayoutProps<…>`).
- TypeScript strict (`noUncheckedIndexedAccess` on). No `any` without a written reason.
  TypeScript is pinned to 6.0.x because `eslint-config-next` requires `<6.1`.
- ESLint 9 (flat config) because `eslint-plugin-react` in `eslint-config-next` doesn't support
  ESLint 10 yet. Prettier.
- Styling: **SCSS Modules + CSS custom properties**. NO Tailwind, NO CSS-in-JS.
- Allowed runtime libs: `clsx`, `lucide-react`, `zod` v4 (same schema client + server),
  `next-intl` (`/en`, `/fr`, `/ar`). Forbidden: MUI, Chakra, shadcn runtime, Bootstrap, jQuery.
- Dev: `sass`, `vitest`, `@testing-library/react`, `jsdom`, `@playwright/test`,
  `@axe-core/playwright`, `sharp` (image script only).
- Theme: `data-theme="light|dark"` on `<html>`, light by default, no flash (inline head script).
- `apps/api`: Node + Express + Prisma 6 + PostgreSQL 16, argon2id (@node-rs/argon2), server
  sessions, TOTP 2FA (otpauth, qrcode), helmet, express-rate-limit, Resend (console fallback),
  pino. Tests: vitest + supertest on a real Postgres (`npm run db:up`, port 5433).
- `packages/shared`: schemas, availability rules and dates shared by both apps. Change rules
  there, never copy them into one app.

## Brand (tokens only, never raw values in components)

Light: page `#FBF6EF` · surface `#FFFFFF` · surfaceSoft `#E9EFE5` · text `#2B2520` · textMuted
`#6A5F55` · border `#E6DCCF` · accent (clay) `#A64B2E` · accentHover `#86391F` · onAccent `#FFFFFF`
· sageDeep `#4E6450`. Dark bands on light ("ink" scheme): `#241F1B`, card `#2F2924`, line
`#3F3730`, accent `#E39276`, muted `#CFC4B8`. Dark theme: page `#1C1916` · surface `#26221E` · text
`#F4EEE6` · textMuted `#B5AA9E` · accent `#E39276` · onAccent `#1C1916` · sageDeep `#A9BFA7`.
All values live in `src/styles/abstracts/_tokens.scss`; `tests/unit/contrast.test.ts` fails any
text pair under WCAG AA 4.5:1. Keep it that way.

- Fonts (`next/font/local`, files committed in `src/styles/fonts`): Fraunces (display, SOFT 100,
  light–semibold, one italic clay word per headline), Figtree (body/UI), Readex Pro (Arabic,
  /ar only).
- Shapes: photos in arch frames (`Arch` component / `arch()` mixin), pill buttons, 12px inputs,
  20–30px panels, soft warm shadows, no hard card borders.
- **Smile line**: one hand-drawn clay curve, same shape and colour everywhere
  (`src/lib/brand/smile.ts`, `SmileLine` component, `public/brand/smile-line.svg`). Appears in:
  wordmark (under "ss"), active nav underline, under the home headline word, hero bottom edge,
  footer top edge (mirrored), section dividers, booking confirmation, dashboard empty states, 404. Favicon: cream smile line on a clay arch (`src/app/icon.svg`). Never vary it.
- Intro loader: first visit per session only; clay screen, cream smile line draws, screen splits
  like a zipper (top up, bottom down); <1.6s; Skip button + click anywhere; overlay (never blocks
  LCP); transform/opacity only; off with `prefers-reduced-motion`.
- Motion: gentle and rich (headlines rise, images settle, lines draw, time bar grows, cards
  reveal). CSS first, transform/opacity only, once per element, all off with reduced motion.
  Use `Reveal` / `data-reveal` (one shared observer in `RevealRoot`).
- Logo: "Idrissi" in Fraunces + smile line under "ss" + "Cabinet dentaire" small caps. No tooth
  icon anywhere.

## Structure

```
apps/web/src/
  app/[locale]/          pages (root layout lives here); kit/ = hidden component kit
  components/{ui,layout,sections,forms,admin}/Name/{Name.tsx,Name.module.scss,Name.test.tsx}
  app/[locale]/admin/    dashboard (sign-in screens + (desk)/ screens)
  lib/{data,i18n,seo,utils,brand,security,admin}
  content/<locale>/      typed page copy, zod-parsed (lib/data/content.ts)
  messages/<locale>.json UI strings only
  styles/{abstracts,base,fonts}
apps/web/tests/{unit,e2e,admin}   apps/web/scripts/   apps/web/public/ (WebP only)
apps/api/{prisma,src/{routes,domain,auth,lib},scripts,tests}   packages/shared/src/
```

Dashboard decisions: `docs/decisions-dashboard.md`. Backend decisions: `docs/decisions-backend.md`.
API reference: `docs/api.md` (REST under `/api/v1`, one error shape `{ error: { code, message } }`).
Backend MUST/SHOULD/LATER list: `docs/finalBE.md`. Patient messages go through the outbox
(`apps/api/src/lib/outbox.ts`) in the same transaction as the change, never sent inside a request.

Data rules: components never import JSON, seeds or a DB. They call `getRepository()`
(`lib/data`), which returns `demoRepo` or `apiRepo` (`DATA_SOURCE=demo|api`). Dashboard
screens call the API through `lib/admin/client.ts` (`api()`, `useAdminData()`), never fetch
directly; role gates live in `lib/admin` and are enforced again by the API. Every string lives in
`content/` or `messages/`. Dates stored in UTC, shown in `Africa/Casablanca` via
`lib/utils/dates.ts` (offsets always from tz data, never hard-coded). FR/AR content that is
still a copy of EN is marked `needsTranslation: true` / `untranslated()`.

## Coding rules

SCSS (enforced by `scripts/check-scss.mjs`):

- Every module starts with `@use "abstracts" as *;`. Mobile first with `mq(sm|md|lg|xl)`
  (640/768/1024/1280).
- Only `color()`, `space()`, `radius()`, `shadow()`, `rem()`, `z()` (+ `duration()`, `ease()`,
  `font()`, `fluid()`) and the flex/text/on-hover/focus-ring/motion-ok/arch mixins. Never raw
  hex/rgb/px/ms values in modules.
- Logical properties everywhere (RTL). Animate only transform/opacity, always inside
  `@include motion-ok`. No `!important`, no IDs, no tag selectors, nesting ≤3, ~250 lines max.
- Z layers: base, raised, sticky, overlay, modal, toast, cursor.
- Class names camelCase: component + part + state (`heroTextColumn`, `navLinksLinkIsActive`).

Components:

- One folder each, typed `NameProps`, variants via lookup tables.
- Server components by default; push `"use client"` to the smallest leaf.
- Semantic elements, visible focus-visible ring, 44px targets, one H1 per page, skip link.
- Design every state: default, focus, error, loading, empty, success. Skeletons, not spinners.
- Images only through `Media`: WebP, sizes, real alt, width/height, fixed ratio per slot, lazy
  below the fold, hero `priority`.
- Comments explain why, not what. No TODO without `(@owner, #issue)`.
- Client components only receive the message namespaces listed in `CLIENT_NAMESPACES`
  (`app/[locale]/layout.tsx`); add a namespace there when a client leaf needs it.

SEO per page: title ≤60, description ≤155, canonical, hreflang en/fr/ar, Open Graph. JSON-LD:
`Dentist` (home, clinic), `FAQPage` (FAQ, care pages), `BreadcrumbList` (care pages). Sitemap +
robots. `/admin`, `/appointment/*`, `/book/confirmed`, `/kit` are noindex.

Security (front end): every env var in `.env.example`, validated by zod (`src/env.ts`); demo
needs zero secrets, production refuses weak secrets. Forms: one zod schema client + server,
honeypot (`website`), timing check (`startedAt`, ≥3s), per-IP limit. No `dangerouslySetInnerHTML`
unless sanitised (only the constant theme script and JSON-LD). Headers in
`src/lib/security/headers.ts` (CSP, HSTS in prod, Referrer-Policy, Permissions-Policy, no
x-powered-by). No analytics before cookie consent.

Images: free licence only (Unsplash, Pexels), WebP 640/960/1440/1920, q 78–82, via
`npm run images`; credit every image (`assets/credits.json` → `npm run credits`); demo photos
`placeholder: true`. Ask before downloading.

Quality targets: axe 0 serious; Lighthouse mobile Perf/A11y/BP ≥95, SEO 100; LCP <2s, INP
<200ms, CLS <0.05; our client JS ≤50KB gzip per route on top of the framework (D-17); every page checked at 360/768/1440, light + dark,
LTR + RTL. `npm run leaks` fails on assistant names, lorem ipsum, example.com, template phones.

## Pages (plan in `roadmap/00-code-plan.md` §3)

Public under `/[locale]`: `/`, `/care`, `/care/{check-ups,fillings,children,orthodontics,
crowns-implants}` (one template), `/care/emergencies` (call-first), `/team`, `/first-visit`,
`/clinic`, `/faq` (incl. "Cost, insurance & payment"), `/contact`, `/book`, `/book/confirmed`,
`/appointment/[token]`, `/legal` (notice + terms + booking terms + accessibility), `/privacy`
(privacy + cookies + data request form), `/thank-you`, 404, 500. No insurance page, no
newsletter. Dashboard `/[locale]/admin` (2FA): login, 2fa, first-login, Today, Agenda,
Appointments (list + detail), Schedule, Services, Messages, Data requests, Team, Settings,
Activity. Roles: owner, practitioner, reception.
