# Contributing

How work happens on `template-dental`. The full rule set is in `CLAUDE.md`; this is the
day-to-day workflow.

## Set up

```bash
nvm use            # Node 22.12+ (.nvmrc)
npm run setup      # npm ci, .env.local from the example, Playwright browser
npm run dev        # http://localhost:3000 → /en
```

The demo needs no secrets and no database (`DATA_SOURCE=demo`).

## Branches and commits

- Branch per area from `main`: `feat/<area>-<name>` (e.g. `feat/layout-shell`,
  `feat/page-home`, `fix/booking-slot-taken`).
- One purpose per commit and per PR.
- Conventional commits, ≤72 characters, imperative mood:
  - `feat(kit): add before/after slider`
  - `fix(data): keep reschedule inside the booking window`
  - `docs: record CSP decision`
  - `chore(deps): pin next 16.5.3`
  - Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`.
- No co-author trailers or tool attribution in commits, code, comments or docs.

## Before every commit

```bash
npm run check      # typegen + tsc, ESLint, SCSS rules, i18n parity, vitest, Prettier
```

Before a page phase is called done, also:

```bash
npm run e2e        # Playwright + axe at 360 / 768 / 1440
npm run leaks      # expected to list template contact details until a buyer replaces them
```

## Adding things

- **A component**: `src/components/<group>/Name/Name.tsx` + `Name.module.scss` (+ test).
  Typed `NameProps`, variants via lookup tables, server component unless it needs the
  browser. Add it to the kit page (`src/app/[locale]/kit/page.tsx`).
- **A string**: UI text in `src/messages/en.json` (same key in `fr.json` and `ar.json`);
  page copy in `src/content/en/…` (same file in `fr/` and `ar/`, marked
  `needsTranslation: true` until translated). `npm run check` fails on missing keys.
- **Data**: extend `Repository` in `src/lib/data/repository.ts`, implement it in
  `demo-repo.ts`, add a zod schema in `lib/data/schemas/`. Components never read seeds.
- **A colour or size**: add the token in `src/styles/abstracts/_tokens.scss`. If it is a
  text colour, add the pair to `tests/unit/contrast.test.ts`.
- **An image**: put the original in `apps/web/assets/originals/<slot>/`, run `npm run images`,
  list the widths in the media entry, add the credit to `assets/credits.json`, run
  `npm run credits`. Free licence only.
- **A dependency**: ask the owner first. Pin the exact version.

## Releasing

```bash
npm run build:release   # check + leaks + no placeholders + translations complete + build
npm run package         # release/template-dental-<version>.zip (committed files only)
```

Update `CHANGELOG.md` with every release.
