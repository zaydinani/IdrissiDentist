# template-dental — Cabinet Dentaire Dr. Idrissi

An Altio Next.js template for a small dental clinic: a calm, informational site with online
booking, in English, French and Arabic (RTL). The clinic is fictional (a case study).

## Status

| Step | What                                                                                                 | State |
| ---- | ---------------------------------------------------------------------------------------------------- | ----- |
| 1    | Brief summary + questions                                                                            | done  |
| 2    | Code plan (`roadmap/00-code-plan.md`) + backlog (`docs/finalFE.md`)                                  | done  |
| 3    | Setup: tooling, tokens, i18n, data layer, shared kit, `/kit`, handoff docs                           | done  |
| 4    | Global layout (header, nav, footer, intro loader, cookie banner)                                     | done  |
| 5    | Home page, matching `design/home-v2.html`                                                            | done  |
| 6    | Every other public page (care, team, visit, FAQ, contact, booking, manage, legal, privacy, 404, 500) | done  |
| 6b   | Photos + motion round (photos, live opening status, motion everywhere, extras)                       | done  |
| 7    | Staff dashboard (`/[locale]/admin`, 14 screens, EN/FR/AR) + clinic API (`apps/api`)                  | done  |
| 8    | Real backend: REST `/api/v1`, outbox emails EN/FR/AR, single-use 2FA codes, overlap guard, jobs      | done  |

Full status and next steps: `docs/project-status.md`. Decisions: `docs/decisions.md`. Review screenshots: `npm run screenshots -w apps/web` (server on
port 3100) writes 360/768/1440 × light/dark × LTR/RTL captures to `apps/web/screenshots/`.

## Run it

Needs Node 22.12+ (`.nvmrc`).

**Website only (demo).** No database, no secrets: the site uses an in-memory repository.

```bash
npm run setup     # first time: npm ci, .env.local, Playwright browser
npm run dev:web   # http://localhost:3000 → redirects to /en
```

**Website + dashboard + API.** Postgres 16 on port 5433 (Docker if it runs, otherwise the
embedded copy), then the API on port 4000 and the site in API mode:

```bash
cp apps/api/.env.example apps/api/.env     # dev values work as they are
npm run db:up                              # start Postgres, create the databases
npm run db:migrate && npm run db:reset-demo # schema + demo data around today
# apps/web/.env.local: DATA_SOURCE=api, API_URL=http://127.0.0.1:4000,
#                      API_SHARED_SECRET = the same value as in apps/api/.env
npm run dev                                # API on :4000 + site and dashboard on :3000/en/admin
npm run jobs                               # optional: send queued emails (outbox), reminders, retention
```

API reference: `docs/api.md`. Backend decisions: `docs/decisions-backend.md`. What's left:
`docs/finalBE.md`. With `DATA_SOURCE=demo` (the default) the website still runs on its in-memory
data with no API at all.

**Production environment variables.** API (`apps/api/.env.example` lists them all): `NODE_ENV=production`,
`DATABASE_URL`, `WEB_ORIGIN`, `PUBLIC_SITE_URL`, `SESSION_SECRET` (32+ random characters),
`TOTP_ENCRYPTION_KEY` (32 bytes, base64), `API_SHARED_SECRET`, `RESEND_API_KEY` + `MAIL_FROM`,
`COOKIE_SECURE=true`, empty `CLOCK_NOW`. Website: `DATA_SOURCE=api`, `API_URL`, the same
`API_SHARED_SECRET`, `NEXT_PUBLIC_SITE_URL`. Production refuses weak or default secrets.

Demo logins (local demo data only, never in production):

| Who                 | Email                          | Role         |
| ------------------- | ------------------------------ | ------------ |
| Dr. Salma Idrissi   | `salma@cabinet-idrissi.test`   | owner        |
| Dr. Youssef Bennani | `youssef@cabinet-idrissi.test` | practitioner |
| Khadija             | `khadija@cabinet-idrissi.test` | reception    |

Password `calm-desk-tangier-26`. Two-step: add the secret `JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP` to an
authenticator app (one entry works for every demo account). `CLOCK_NOW` in `apps/api/.env`
pins the demo to a working day; leave it empty for the real time.

The component kit is at `/en/kit` in dev (production: only with `ENABLE_KIT=true`).

## Scripts (run from the repo root)

| Script                    | Does                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `npm run dev`             | API + website together (one terminal); `dev:web` for the website alone                                 |
| `npm run build` / `start` | Production build / serve                                                                               |
| `npm run check`           | typegen + `tsc`, ESLint, SCSS rules, i18n parity, unit tests, Prettier. Must pass before every commit  |
| `npm run e2e`             | Playwright + axe tests for every page at 360 / 768 / 1440 (light/dark, EN/AR)                          |
| `npm run api:test`        | API tests (vitest + supertest) on the real Postgres test database (`test:api` works too)               |
| `npm run db:up`           | Postgres 16 on port 5433 (Docker, or the embedded copy); then `db:migrate`, `db:seed`, `db:reset-demo` |
| `npm run jobs`            | Outbox, reminders and retention jobs; `npm run jobs -- outbox` runs one                                |
| `npm run e2e:admin`       | Dashboard Playwright + axe tests: API + site in API mode on their own database, pinned to a Tuesday    |
| `npm run leaks`           | Fails on assistant names, filler text, example domains, template phones                                |
| `npm run images`          | `apps/web/assets/originals/**` → WebP 640/960/1440/1920 in `public/images`                             |
| `npm run credits`         | Rebuilds `apps/web/CREDITS` from `assets/credits.json`                                                 |
| `npm run build:release`   | check + leaks + no placeholders + translations complete + build                                        |
| `npm run package`         | Zips the buyer package into `release/`                                                                 |

## Where things are

```
CLAUDE.md                 every rule (read first)
CONTRIBUTING.md           workflow: branches, commits, adding things
docs/decisions.md         decisions log (open + closed)
docs/decisions-dashboard.md  choices made while building the dashboard and API
docs/finalBE.md           backend LATER list
docs/finalFE.md           front-end backlog with status
roadmap/                  briefs (01, 02, 02b, 03) and the code plan (00)
design/home-v2.html       approved home design
apps/web/
  src/app/[locale]/       pages; kit/ = component kit
  src/app/[locale]/admin/ dashboard: sign-in screens and (desk)/ screens
  src/components/         ui/, layout/, sections/, forms/, admin/
  src/lib/data/           repository interface, schemas, demo repo, api repo (DATA_SOURCE=api)
  src/lib/admin/          dashboard client helpers (fetch, roles, formatting)
  src/lib/{i18n,security,utils,brand}
  src/content/<locale>/   page copy (typed, zod-parsed)
  src/messages/<locale>.json  UI strings
  src/styles/             tokens, functions, mixins, base styles, fonts
  src/brand.config.ts     clinic details + feature switches
  scripts/                check and build scripts
  tests/unit, tests/e2e, tests/admin (dashboard e2e)
apps/api/                 Express + Prisma API: auth with 2FA, bookings, roles, jobs
  prisma/                 schema + migrations
  src/routes/             auth, admin-*, public (the website's server calls)
  scripts/                db-up, seed, jobs
  tests/                  vitest + supertest
packages/shared/          schemas, availability rules and dates used by both apps
```

## Continue on another computer

1. Install Node 22.12+ and git. Clone the repo.
2. `npm run setup`, then `npm run check` (should be green).
3. Read `CLAUDE.md`, then `docs/decisions.md` for anything OPEN, then the next step above.

## Known gaps

- Photos are demo placeholders (`placeholder: true`). Slots the designs have no place for were
  left out (Emergencies, team group shot, First visit). The map is a static OpenStreetMap picture (D-34).
- Lighthouse mobile: every key page meets the targets (`docs/project-status.md` §4).
- Dashboard: checked at 1280 and 1024 only. Backend LATER list: `docs/finalBE.md`.
- `[Bracketed]` placeholders (address, registration numbers, CNDP number, retention periods)
  stay until a real clinic's details go in; `build:release` fails while any remain.
- `brand.config.ts` holds template contact details; `npm run leaks` lists them until replaced.
- Not built yet: sitemap, robots, OG images, `Person` JSON-LD.
- 404 and 500 are sent as an error shell the browser fills in (Next 16 with a `[locale]` root
  layout); they need JS. Differences from the page designs: `docs/finalFE.md` §13.
- CSP allows inline scripts (with SRI on files); see D-12 for the stricter option.
- JS budget: our client code ≤50 KB gzip per route on top of the framework (D-17).

## Licence

See `apps/web/LICENSE`; third-party assets in `apps/web/CREDITS`.
