# template-dental — Cabinet Dentaire Dr. Idrissi

An Altio Next.js template for a small dental clinic: a calm, informational site with online
booking, in English, French and Arabic (RTL). The clinic is fictional (a case study).

## Status

| Step | What                                                                                                 | State                          |
| ---- | ---------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1    | Brief summary + questions                                                                            | done                           |
| 2    | Code plan (`roadmap/00-code-plan.md`) + backlog (`docs/finalFE.md`)                                  | done                           |
| 3    | Setup: tooling, tokens, i18n, data layer, shared kit, `/kit`, handoff docs                           | done                           |
| 4    | Global layout (header, nav, footer, intro loader, cookie banner)                                     | done                           |
| 5    | Home page, matching `design/home-v2.html`                                                            | done                           |
| 6    | Every other public page (care, team, visit, FAQ, contact, booking, manage, legal, privacy, 404, 500) | done                           |
| 6b   | Photos + motion round (photos, live opening status, motion everywhere, extras)                       | **done, waiting for owner OK** |
| 7    | Admin dashboard (UI on the demo repository)                                                          | not started                    |

Decisions: `docs/decisions.md`. Review screenshots: `npm run screenshots -w apps/web` (server on
port 3100) writes 360/768/1440 × light/dark × LTR/RTL captures to `apps/web/screenshots/`.

## Run it

Needs Node 22.12+ (`.nvmrc`). No database, no secrets: the demo uses an in-memory repository.

```bash
npm run setup     # first time: npm ci, .env.local, Playwright browser
npm run dev       # http://localhost:3000 → redirects to /en
```

The component kit is at `/en/kit` in dev (production: only with `ENABLE_KIT=true`).

## Scripts (run from the repo root)

| Script                    | Does                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run dev`             | Next dev server (Turbopack)                                                                           |
| `npm run build` / `start` | Production build / serve                                                                              |
| `npm run check`           | typegen + `tsc`, ESLint, SCSS rules, i18n parity, unit tests, Prettier. Must pass before every commit |
| `npm run e2e`             | Playwright + axe tests for every page at 360 / 768 / 1440 (light/dark, EN/AR)                         |
| `npm run leaks`           | Fails on assistant names, filler text, example domains, template phones                               |
| `npm run images`          | `apps/web/assets/originals/**` → WebP 640/960/1440/1920 in `public/images`                            |
| `npm run credits`         | Rebuilds `apps/web/CREDITS` from `assets/credits.json`                                                |
| `npm run build:release`   | check + leaks + no placeholders + translations complete + build                                       |
| `npm run package`         | Zips the buyer package into `release/`                                                                |

## Where things are

```
CLAUDE.md                 every rule (read first)
CONTRIBUTING.md           workflow: branches, commits, adding things
docs/decisions.md         decisions log (open + closed)
docs/finalFE.md           front-end backlog with status
roadmap/                  briefs (01, 02, 02b, 03) and the code plan (00)
design/home-v2.html       approved home design
apps/web/
  src/app/[locale]/       pages; kit/ = component kit
  src/components/         ui/, layout/, sections/, forms/ (admin/ comes next)
  src/lib/data/           repository interface, schemas, availability engine, demo repo
  src/lib/{i18n,security,utils,brand}
  src/content/<locale>/   page copy (typed, zod-parsed)
  src/messages/<locale>.json  UI strings
  src/styles/             tokens, functions, mixins, base styles, fonts
  src/brand.config.ts     clinic details + feature switches
  scripts/                check and build scripts
  tests/unit, tests/e2e
```

## Continue on another computer

1. Install Node 22.12+ and git. Clone the repo.
2. `npm run setup`, then `npm run check` (should be green).
3. Read `CLAUDE.md`, then `docs/decisions.md` for anything OPEN, then the next step above.

## Known gaps

- FR and AR text is still a copy of EN (marked `needsTranslation`). In RTL, English sentences
  show their full stop on the left until real Arabic replaces them.
- Photos are demo placeholders (`placeholder: true`). Slots the designs have no place for were
  left out (Emergencies, team group shot, First visit). The map is a tinted frame with an
  OpenStreetMap link (D-23).
- Lighthouse has not been run: it is not installed and needs the owner's OK. Lab numbers were
  measured with Playwright instead (docs/motion-plan.md, "Measured").
- Dashboard motion and staff avatars wait for the dashboard itself.
- `[Bracketed]` placeholders (address, registration numbers, CNDP number, retention periods)
  stay until a real clinic's details go in; `build:release` fails while any remain.
- `brand.config.ts` holds template contact details; `npm run leaks` lists them until replaced.
- Not built yet: sitemap, robots, OG images, `Person` JSON-LD, admin dashboard, the API.
- 404 and 500 are sent as an error shell the browser fills in (Next 16 with a `[locale]` root
  layout); they need JS. Differences from the page designs: `docs/finalFE.md` §13.
- CSP allows inline scripts (with SRI on files); see D-12 for the stricter option.
- JS budget: our client code ≤50 KB gzip per route on top of the framework (D-17).

## Licence

See `apps/web/LICENSE`; third-party assets in `apps/web/CREDITS`.
