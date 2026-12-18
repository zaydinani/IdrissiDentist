# 00 — Code plan

Project: `template-dental` — Cabinet Dentaire Dr. Idrissi
Pipeline step: 5 of 12 (code plan)
Status: draft, waiting for owner confirmation
Date: 2026-12-18
Inputs: `01-client-persona-and-brief.md`, `02-mini-brand.md`, `02b-design-brief-and-moodboard.md`, `03-site-map-and-pages.md`, approved home design (`design/home-v2.html`)

---

## 0. Decisions taken before this plan (owner: Zayd, 2026-12-18)

These override the older roadmap files where they differ. Log them in `docs/decisions.md` at setup.

| Decision | Replaces |
|---|---|
| No `/insurance` page: insurance is a home section ("Clear plans") + a FAQ group "Cost, insurance & payment" | `03` site map `/insurance` |
| `/legal` = legal notice + terms of use + booking terms + accessibility, one page. `/privacy` = privacy + cookies + data request form, one page | `03` `/legal/[doc]` (6 docs) + `/legal/data-request` |
| No newsletter | `03` footer newsletter |
| Before/after: two drag sliders on home | `01` "one compact slider" |
| Dashboard in EN/FR/AR | `03` open question 1 |
| "First available" practitioner allowed | `03` open question 3 |
| Booking window 8 weeks | `03` open question 4 |
| Repo root is `D:\projects\Altio\IdrissiDentist` (package name `template-dental`) | — |
| Intro loader: clay screen, cream smile line, splits like a zipper | `02` "clay line on cream" |
| CSP: script hashes, no nonces, so pages stay static. `'unsafe-inline'` allowed for styles only | — |
| Fonts via `next/font/local`, font files committed (offline builds) | `02` "next/font" (unspecified) |
| Copy fixes on the design: "Cancel online up to 24 hours before" (not "Free cancellation"), tile label "NO. 01 · CHECK-UPS" (not "MOST BOOKED"), emergency tile "Call us: we'll tell you when you can come today", Sunday "Closed" | design copy |
| Real-people photos (free licence, `placeholder: true`) replace the illustrated dentist in the design | design hero illustration |
| Dev dependencies approved: `sass`, `vitest`, `@testing-library/react`, `jsdom`, `@playwright/test`, `@axe-core/playwright`, `eslint`, `eslint-config-next`, `prettier`, `typescript`, `@types/*`, `sharp` (dev, image script only) | — |

---

## 1. Repo structure

```
IdrissiDentist/                      repo root, package "template-dental"
├── apps/
│   ├── web/                         Next.js 16 front end (this phase)
│   └── api/                         Express + Prisma + PostgreSQL (later)
├── roadmap/                         00 code plan + 01, 02, 02b, 03
├── design/                          approved designs (home-v2.html), reference only
├── docs/
│   ├── finalFE.md                   front-end backlog (MUST/SHOULD/LATER, S/M/L)
│   ├── finalBE.md                   back-end backlog (written before the API phase)
│   └── decisions.md                 decisions log
├── CLAUDE.md  CONTRIBUTING.md  CHANGELOG.md  README.md
├── package.json                     npm workspaces: ["apps/*"], engines node >=22
├── .nvmrc                           22
├── .editorconfig  .gitignore  .prettierrc.json  .prettierignore
```

`apps/web`:

```
apps/web/
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── layout.tsx           html lang/dir, fonts, theme script, shell
│   │   │   ├── page.tsx             Home
│   │   │   ├── (site)/...           public pages (see §3)
│   │   │   ├── admin/...            dashboard (later)
│   │   │   ├── not-found.tsx
│   │   │   └── error.tsx            500
│   │   ├── kit/page.tsx             hidden component kit (dev only)
│   │   ├── robots.ts  sitemap.ts  manifest.ts
│   │   ├── icon.svg  apple-icon.png
│   │   └── global-not-found.tsx     404 outside a locale
│   ├── proxy.ts                     next-intl locale routing (Next 16 "proxy", ex-middleware)
│   ├── brand.config.ts              clinic identity + feature switches
│   ├── env.ts                       zod-validated env
│   ├── components/{ui,layout,sections,forms,admin}/Name/{Name.tsx,Name.module.scss,Name.test.tsx}
│   ├── content/{en,fr,ar}/          typed content, zod-checked at build
│   ├── messages/{en,fr,ar}.json     UI strings only
│   ├── lib/
│   │   ├── data/                    repository interface, demoRepo, schemas, availability
│   │   ├── i18n/                    routing, request config, helpers
│   │   ├── seo/                     metadata builder, JSON-LD builders
│   │   └── utils/                   dates (Africa/Casablanca), phone, wa.me, ics, rate limit
│   └── styles/
│       ├── abstracts/               _tokens, _functions, _mixins, _breakpoints, _z, _index
│       ├── base/                    _reset, _typography, _motion, _theme
│       └── globals.scss
├── tests/{unit,e2e}
├── scripts/                         check-i18n, check-leaks, check-placeholders, optimize-images, credits, package
├── public/                          WebP images, fonts are in src/styles/fonts
├── .env.example  CREDITS  LICENSE
├── next.config.ts  tsconfig.json  eslint.config.mjs  vitest.config.ts  playwright.config.ts
```

---

## 2. Phases

Each phase: branch `feat/<area>-<name>`, conventional commits (≤72 chars, imperative), `npm run check` green before merge, STOP for owner review where marked.

| # | Phase | Branch | Done when | Gate |
|---|---|---|---|---|
| 1 | Planning files | `feat/docs-plan` | This file + `docs/finalFE.md` | STOP |
| 2 | App scaffold | `feat/setup-app` | Node 22, Next 16 pinned, TS strict, workspaces, `npm run dev` serves `/en` | |
| 3 | Repo hygiene | `feat/setup-tooling` | `.gitignore`, editorconfig, ESLint flat config, Prettier, vitest, Playwright + axe | |
| 4 | Scripts | `feat/setup-scripts` | `dev`, `build`, `check`, `setup`, `package`, `build:release`, `leaks` | |
| 5 | Env | `feat/setup-env` | `.env.example` + `env.ts` zod; demo runs with zero secrets; prod refuses weak secrets | |
| 6 | Brand + tokens | `feat/brand-tokens` | `brand.config.ts`, SCSS abstracts, light/dark/ink schemes, no theme flash | |
| 7 | Fonts | `feat/brand-fonts` | Fraunces (SOFT), Figtree, Readex Pro on /ar only | |
| 8 | Data layer | `feat/data-repo` | Repository interface, schemas, demoRepo, availability engine + unit tests | |
| 9 | Shared kit | `feat/kit-ui` | Every §4 `ui` component + `/kit` page | |
| — | Handoff docs | `feat/docs-handoff` | CLAUDE.md, CONTRIBUTING, CHANGELOG, README | STOP (step 3) |
| 10 | Global layout | `feat/layout-shell` | Emergency bar, header, phone menu, sticky bar, footer, cookie banner, loader | STOP (step 4) |
| 11a | Home | `feat/page-home` | All 11 home sections, screenshots 360/768/1440 × light/dark × LTR/RTL | STOP (step 5) |
| 11b | Other pages | `feat/page-<name>` | One branch per page or page group | STOP per group |
| 12 | Forms | `feat/forms-<name>` | Booking, manage appointment, contact, data request: zod both sides, honeypot, timing, rate limit | STOP |
| 13 | Admin UI | `feat/admin-<screen>` | Dashboard screens on demoRepo with a demo staff session (real auth comes with the API) | later |
| 14 | SEO | `feat/seo-meta` | Metadata, hreflang, OG images, JSON-LD, sitemap, robots | |
| 15 | Legal | `feat/legal-pages` | `/legal`, `/privacy` template text with visible notice | |
| 16 | API | `feat/api-*` | Express + Prisma + PostgreSQL, `DATA_SOURCE=api` | later |

---

## 3. Routes

Every public route is `/[locale]/...` with `locale ∈ {en, fr, ar}`, English slugs in all languages. `/` redirects to the best locale (Accept-Language, then `en`). All public pages are statically generated (`generateStaticParams` per locale + `setRequestLocale`); live bits (next free days, open now) are small client leaves that read the repository through route handlers, so the page itself stays static.

### Public

| Route | File (under `app/[locale]`) | Render | Index | JSON-LD |
|---|---|---|---|---|
| `/` | `page.tsx` | static + live leaves | yes | `Dentist` |
| `/care` | `care/page.tsx` | static | yes | `BreadcrumbList` |
| `/care/check-ups` · `fillings` · `children` · `orthodontics` · `crowns-implants` | `care/[slug]/page.tsx` (one template, `dynamicParams = false`) | static | yes | `FAQPage`, `BreadcrumbList` |
| `/care/emergencies` | `care/emergencies/page.tsx` (call-first layout) | static + open-now leaf | yes | `FAQPage`, `BreadcrumbList` |
| `/team` | `team/page.tsx` | static | yes | `Person` ×2 (Dentist `employee`) |
| `/first-visit` | `first-visit/page.tsx` | static | yes | — |
| `/clinic` | `clinic/page.tsx` | static + hours leaf | yes | `Dentist` |
| `/faq` | `faq/page.tsx` (groups incl. "Cost, insurance & payment") | static | yes | `FAQPage` |
| `/contact` | `contact/page.tsx` | static + form | yes | — |
| `/book` | `book/page.tsx` (one page, 6 steps, step in `?step=` search param) | static shell + client flow | yes | — |
| `/book/confirmed` | `book/confirmed/page.tsx` | dynamic (reads booking ref) | noindex | — |
| `/appointment/[token]` | `appointment/[token]/page.tsx` | dynamic | noindex | — |
| `/legal` | `legal/page.tsx` | static | yes | — |
| `/privacy` | `privacy/page.tsx` (+ data request form) | static + form | yes | — |
| `/thank-you` | `thank-you/page.tsx` | static | noindex | — |
| 404 | `[locale]/not-found.tsx` + `app/global-not-found.tsx` | static | — | — |
| 500 | `[locale]/error.tsx` (client) + `app/global-error.tsx` | — | — | — |

### Dashboard `/[locale]/admin` (staff only, 2FA; built on demoRepo in phase 13, real auth with the API)

| Route | Screen |
|---|---|
| `/admin/login` · `/admin/2fa` · `/admin/first-login` | Auth |
| `/admin` | Today |
| `/admin/agenda` | Week / day agenda |
| `/admin/appointments` · `/admin/appointments/[id]` | List + detail |
| `/admin/schedule` | Hours, closures, blocked slots, practitioner days |
| `/admin/services` | Treatments, durations, practitioners, shown online |
| `/admin/messages` | Contact inbox |
| `/admin/data-requests` | Privacy requests queue |
| `/admin/team` | Staff accounts, roles |
| `/admin/settings` | Clinic info, switches, reminder timing, booking window, cancel cutoff |
| `/admin/activity` | Audit log |

All admin routes: `noindex`, out of the sitemap, dynamic. Roles: `owner` (everything), `practitioner` (own agenda, read others), `reception` (agenda, appointments, messages; no team/settings).

### Other

| Route | Notes |
|---|---|
| `/kit` | Hidden component kit. `notFound()` unless `NODE_ENV !== "production"` or `ENABLE_KIT=true`; excluded by `package`/`build:release`; `noindex` |
| `/api/availability` · `/api/next-free` | Route handlers over the repository (demo now, API later); `Cache-Control: no-store` |
| `robots.txt` · `sitemap.xml` · `manifest.webmanifest` | Generated |

---

## 4. Shared component kit

Folder per component, typed `NameProps`, variants via lookup tables, server component unless noted (`client`).

### `ui/` (primitives)

| Component | Notes |
|---|---|
| `Button` | variants primary (clay pill) · secondary (outline) · ghost · onDark; sizes md/lg; `asLink`; loading state; 44px min |
| `TextLink` | smile-line hover underline |
| `Icon` | lucide-react wrapper, size lookup, `aria-hidden` by default; RTL mirroring for directional icons |
| `SmileLine` | the motif as one SVG path; props: `variant` (underline · divider · edge · art), `mirrored`, `draw` (animate in on view). One path, one colour, always |
| `Wordmark` | "Idrissi" + smile under "ss" + "Cabinet dentaire" small caps; sizes |
| `Monogram` | "i" in an arch (dashboard) |
| `Arch` | arch-topped frame wrapper (ratio prop: 4:5, 3:4, 1:1) |
| `Media` | the only image entry point: WebP `srcSet` 640/960/1440/1920, `sizes`, alt required, width/height, fixed ratio per slot, lazy unless `priority`, `placeholder` flag surfaced in dev |
| `Badge` / `Chip` | static label; selectable chip (`client`) for reason pickers |
| `RoundBadge` | rotated circular "Next free day" badge |
| `Card` | surface panel, radius 20–30, warm shadow; tones: surface · soft (sage) · clay · ink |
| `Stat` | big number + caption |
| `Eyebrow` | small caps section label |
| `Heading` | h1–h4 with the one italic clay word (`accent` prop) and optional smile underline |
| `Accordion` | `details/summary` based, animated chevron (`client` only for search filtering) |
| `Tabs` / `SegmentedList` | used by team switcher (`client`) |
| `BeforeAfter` | drag/keyboard slider, `role="slider"`, arrow keys, labels (`client`) |
| `TimeBar` | 0–30 min bar that grows on view |
| `Skeleton` | shimmer-free pulse (opacity), shapes: text, pill, calendar |
| `Toast` + `ToastRegion` | `client`, `aria-live` |
| `Field`, `Input`, `Textarea`, `Checkbox`, `Toggle`, `Select`, `PhoneInput`, `CharCounter` | 12px radius, label + hint + error, `aria-describedby` |
| `Reveal` | IntersectionObserver wrapper (`client`): rise / settle / draw / stagger, once |
| `VisuallyHidden`, `SkipLink` | a11y |
| `StatusPill` | appointment status with icon + label (never colour alone) |

### `layout/`

`EmergencyBar` (open-now leaf `client`) · `Header` · `NavLinks` (active = smile underline) · `LanguageSwitch` (EN · FR · ع) · `ThemeToggle` (`client`) · `PhoneMenu` (`client`, focus trap, Book + Call pinned) · `StickyPhoneBar` (`client`, after hero) · `Footer` · `CookieBanner` (`client`) · `IntroLoader` (`client`) · `Breadcrumbs` · `Container` · `Section` (tones: page · surface · soft · ink) · `AdminShell` (later).

### `sections/` (home first, reused by inner pages)

`HomeHero` · `AboutStatement` · `CareBento` · `FirstVisitBand` · `BeforeAfterPair` · `TeamSwitcher` · `Testimonials` · `ClearPlans` · `VisitCard` · `BookingPeek` · `FaqPreview` · `BookingBand` · `PractitionerCard` · `StepList` · `HoursTable` · `MapBlock` (static image + "Get directions" link, no third-party embed before consent).

### `forms/`

`BookingFlow` (steps: Treatment → Practitioner → Day → Time → Details → Check) · `MonthCalendar` · `SlotPicker` · `BookingSummary` · `ManageAppointment` · `ContactForm` · `DataRequestForm` · `Honeypot` · shared `useFormAction` hook.

### `admin/` (later)

`TodayTimeline` · `AppointmentRow` · `AgendaGrid` · `ScheduleEditor` · `ServiceTable` · `InboxList` · `RequestQueue` · `StaffTable` · `SettingsForm` · `AuditLog` · `EmptyState` (with smile line).

---

## 5. Tokens and SCSS

### Files

```
styles/abstracts/
  _tokens.scss       Sass maps: palette per scheme, space scale, radii, shadows, type scale, z layers, durations, easings
  _functions.scss    color(), space(), radius(), shadow(), rem(), z(), font(), duration(), ease()
  _breakpoints.scss  $breakpoints: (sm 640, md 768, lg 1024, xl 1280) + mq()
  _mixins.scss       flex(), text(<role>), on-hover, focus-ring, reduced-motion, visually-hidden, arch($bottom)
  _index.scss        @forward all of the above
styles/base/
  _theme.scss        emits CSS custom properties for :root[data-theme="light|dark"] and [data-scheme="ink"]
  _reset.scss  _typography.scss  _motion.scss
styles/globals.scss
```

`sass` `loadPaths: ["src/styles"]` in `next.config.ts` so every module starts with `@use "abstracts" as *;`.

### How colour works

Components never see hex. `color(accent)` compiles to `var(--color-accent)`. The values live in `_theme.scss`:

| Token | light | dark | ink (dark bands on light) |
|---|---|---|---|
| `page` | #FBF6EF | #1C1916 | #241F1B |
| `surface` | #FFFFFF | #26221E | #2F2924 |
| `surfaceSoft` | #E9EFE5 | (step 6: deep sage, checked AA) | #2F2924 |
| `text` | #2B2520 | #F4EEE6 | #F4EEE6 |
| `textMuted` | #6A5F55 | #B5AA9E | #CFC4B8 |
| `border` | #E6DCCF | (step 6) | #3F3730 |
| `accent` | #A64B2E | #E39276 | #E39276 |
| `accentHover` | #86391F | (step 6) | (step 6) |
| `onAccent` | #FFFFFF | #1C1916 | #1C1916 |
| `sageDeep` | #4E6450 | #A9BFA7 | #A9BFA7 |

"Ink" is a scheme, not a theme: `<Section tone="ink">` sets `data-scheme="ink"`, which re-points the same custom properties, so a `Button` inside the hero needs no special variant. In the dark theme, ink sections get a slightly lifted page tone so they still read as bands. Missing dark values are chosen in phase 6 and contrast-checked by a unit test (`tests/unit/contrast.test.ts` fails under 4.5:1 for every text/background pair).

Status colours (free, full, closed, pending, confirmed, active, completed, cancelled, no_show) are defined in phase 6 and always paired with an icon or label.

### Other scales

- Space: 4px base, `space(1..16)` → `rem`.
- Radius: `sm 12` (inputs, small cards), `md 20`, `lg 30` (panels), `pill 999`, `arch` mixin = `999px 999px N N`.
- Shadows: `soft`, `lift`, warm (`rgb(43 37 32 / x)`), no borders on cards.
- Type: fluid `clamp()` scale, display sizes from the design (hero "calm." up to ~22vw, h2 44–60px desktop).
- Z: `base 0 · raised 10 · sticky 100 · overlay 200 · modal 300 · toast 400 · cursor 500`.
- Motion: durations `fast 160ms · base 320ms · slow 640ms · draw 900ms`, easing `ease-out-soft cubic-bezier(.22,.61,.36,1)`; everything wrapped in `@include motion-ok { ... }` (`prefers-reduced-motion: no-preference`).

### Theme without flash

A tiny inline script in `<head>` (before paint) reads `localStorage.theme` or `prefers-color-scheme` and sets `data-theme`. Its SHA-256 is computed in `next.config.ts` from the same source string and placed in the CSP `script-src`. Default `light`.

### Lint guards

Stylelint is not in the approved list, so a small `scripts/check-scss.mjs` (part of `check`) fails on: raw hex/rgb outside `abstracts/`, `!important`, `#id` selectors, bare tag selectors in modules, physical properties (`margin-left`, `left:` …), animating anything other than transform/opacity, a module missing `@use "abstracts" as *;`, modules over 250 lines.

---

## 6. `brand.config.ts`

```ts
export const brand = {
  name: "Cabinet Dentaire Dr. Idrissi",
  shortName: "Idrissi",
  locales: ["en", "fr", "ar"] as const,
  defaultLocale: "en",
  timeZone: "Africa/Casablanca",
  phone: "+212539000000",          // placeholder, flagged by leaks in release
  whatsapp: "+212600000000",       // placeholder
  email: "hello@[domain]",
  address: { street: "[Street address]", floor: 1, city: "Tangier", country: "MA", geo: { lat: 0, lng: 0 } },
  openedYear: 2019,
  languagesSpoken: ["darija", "fr", "ar", "en", "es"],
  insurance: ["AMO/CNSS", "CNOPS", "mutuelles"],
  payment: { onSiteOnly: true, methods: ["cash", "card"] },
  booking: { windowWeeks: 8, cancelCutoffHours: 24, noteMaxLength: 300, firstAvailable: true },
  features: { showBeforeAfter: true, showTestimonials: true, introLoader: true },
  social: { facebook: null, instagram: null },
} as const;
```

Validated with zod at build. Hours, practitioners and services live in the data layer, not here, because the dashboard edits them.

---

## 7. Content and data

### Two kinds of text

- `messages/<locale>.json`: UI strings (buttons, labels, errors, nav, aria). Used through next-intl `useTranslations` / `getTranslations`.
- `content/<locale>/*.ts`: page copy and structured content (home sections, care pages, FAQ, team bios, legal text). Typed objects, each file `satisfies` a zod-inferred type and is parsed at build (`lib/data/content.ts`), so a missing field fails the build.

Translation markers: each FR/AR content file starts as a copy of EN with `export const meta = { locale: "fr", needsTranslation: true }`; each FR/AR messages file has `"_meta": { "needsTranslation": true }`. `check-i18n` fails on missing or extra keys in any phase, warns on `needsTranslation` in dev, and fails on it in `build:release`.

### Repository interface (`lib/data/repository.ts`)

Components and pages never import JSON or call a DB; they call `getRepository()` which returns `demoRepo` or `apiRepo` depending on `DATA_SOURCE`.

```ts
interface Repository {
  // public
  getServices(locale): Promise<Service[]>
  getPractitioners(locale): Promise<Practitioner[]>
  getOpeningHours(): Promise<WeeklyHours>
  getClosures(range): Promise<Closure[]>
  getMonthAvailability(input: { serviceId; practitionerId | "any"; month }): Promise<DayAvailability[]>   // free | full | closed | past | outOfWindow
  getSlots(input: { serviceId; practitionerId | "any"; date }): Promise<Slot[]>
  getNextFreeDays(input: { count; serviceId? }): Promise<NextFreeDay[]>
  createBooking(input: BookingInput): Promise<BookingResult>        // check + insert atomically (API: one transaction)
  getAppointmentByToken(token): Promise<AppointmentView | null>
  cancelByToken(token, reason?): Promise<Result>
  rescheduleByToken(token, slot): Promise<Result>
  createMessage(input: ContactInput): Promise<Result>
  createDataRequest(input: DataRequestInput): Promise<Result>
  getTestimonials(locale): Promise<Testimonial[]>
  getBeforeAfter(locale): Promise<BeforeAfterCase[]>
  // admin (phase 13)
  ...
}
```

Shared zod schemas in `lib/data/schemas/` (booking, contact, data request, appointment, service, practitioner). The same schema validates the client form and the server action, and will be reused by `apps/api`.

Types: `AppointmentStatus = "pending" | "confirmed" | "active" | "completed" | "cancelled" | "no_show"`. Every entity with media carries `placeholder: boolean`.

### demoRepo

- Seed in `lib/data/demo/` (practitioners, services with durations, weekly hours Mon–Fri 9–13/15–19, Sat 9–13, Bennani Tue/Thu, a few closures, pre-booked appointments generated relative to "today" so the calendar always looks lived-in).
- In-memory store per server process; `createBooking` re-checks the slot inside one synchronous section so two requests can't both win (mirrors the API transaction).
- Deterministic: a fixed seed for generated bookings, so screenshots and tests are stable. Tests can pin "now".

### Availability engine (`lib/data/availability.ts`)

Pure functions, unit tested: opening hours − closures − practitioner days − booked/blocked slots, sliced by service duration, limited to today+1 → +8 weeks (no same-day online slots), "any" = union across practitioners who do the service.

### Dates

Stored as UTC ISO strings. Shown with `Intl.DateTimeFormat(locale, { timeZone: "Africa/Casablanca" })` in `lib/utils/dates.ts` (Morocco's Ramadan clock change is handled by the runtime's tz data). AR uses `ar-MA` with Latin digits, as is usual in Morocco. No date library.

---

## 8. i18n

- next-intl with `defineRouting({ locales: ["en","fr","ar"], defaultLocale: "en", localePrefix: "always" })`, `proxy.ts` for detection/redirect, `createNavigation` for typed `Link`, `redirect`, `usePathname`.
- `[locale]/layout.tsx` sets `<html lang dir>`; `dir="rtl"` for `ar`. All CSS uses logical properties; directional icons (arrows, chevrons) flip via `[dir="rtl"]`; the before/after slider and time bar run right to left in AR.
- Fonts: Fraunces + Figtree loaded in the root locale layout; Readex Pro loaded only when `locale === "ar"` (a separate `next/font/local` instance applied conditionally, so its CSS and files are only requested on /ar). Wordmark stays Latin.
- Language switch keeps the current path (`/en/care/fillings` → `/ar/care/fillings`).
- Metadata per locale with `alternates.languages` (hreflang en/fr/ar + x-default).

---

## 9. Security (front end)

- `env.ts` zod schema; `.env.example` lists every variable; demo needs none (`DATA_SOURCE=demo` default). In `production` with `DATA_SOURCE=api`, refuses missing or weak secrets (length/entropy check).
- Headers in `next.config.ts`: CSP `default-src 'self'; script-src 'self' 'sha256-<theme script>'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`, HSTS (production only), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`, `X-Content-Type-Options: nosniff`, `poweredByHeader: false`.
  - Verify at setup that Next 16's own inline bootstrap scripts work under a hash-only `script-src` with static pages; if they don't, fall back to the nonce approach and tell the owner before going further.
- Forms: server actions, shared zod schema, honeypot field, minimum fill time (3s), per-IP limit (in-memory token bucket in `lib/utils/rate-limit.ts` for the demo; the API takes over later). Error messages never echo input.
- No `dangerouslySetInnerHTML` except JSON-LD, which is built from typed objects and serialised with `<` escaped.
- Cookie banner: no analytics script is loaded before consent; consent stored in a first-party cookie. Map is a static image + link until consent (no third-party embed).

---

## 10. Motion

- CSS keyframes in `_motion.scss`: `rise` (translateY + opacity), `settle` (scale 1.06→1 + opacity), `draw` (mask/clip wipe over the smile line via `transform` on a cover element), `grow` (scaleX for the time bar), `stagger` via `--i` custom property delay.
- `Reveal` (client) adds `data-inview="true"` once via one shared IntersectionObserver; CSS does the rest. Content is visible without JS (no-JS = no animation, never hidden content).
- Headlines rise line by line (each line wrapped in a span server-side).
- Calendar days fade in one after another when a month loads.
- Intro loader: overlay mounted after hydration-safe check of `sessionStorage`; clay screen, cream line draw, top/bottom halves translate out; < 1.6s; Skip button + click anywhere; `prefers-reduced-motion` → never shown. The page renders under it, so LCP is unaffected.
- All of it inside `motion-ok`; reduced motion shows final states.

---

## 11. Images

- `scripts/optimize-images.mjs` (sharp, dev only): `assets/originals/` (git-ignored) → `public/images/<slot>/<name>-{640,960,1440,1920}.webp`, quality 80, plus a generated `lib/data/media-manifest.ts` (width, height, blur colour).
- Slots and ratios: hero arch 4:5, practitioner 3:4, clinic 16:9, care tile 1:1 / 4:5, before/after 4:3.
- Sources: Unsplash/Pexels, real people, warm light. Every image recorded in `CREDITS` (`scripts/credits.mjs` builds it from the manifest). All demo images `placeholder: true`. Downloads are asked for batch by batch.
- Until photos are approved, slots render a tinted arch with the alt text (as in the design file).

---

## 12. Scripts and checks

Root `package.json` forwards to `apps/web` with `-w`.

| Script | Does |
|---|---|
| `dev` | `next dev` (Turbopack) |
| `build` | `next build` |
| `start` | `next start` |
| `setup` | checks Node ≥22, `npm ci`, copies `.env.example` → `.env.local` if missing, installs Playwright browsers |
| `check` | `typecheck` + `lint` + `format:check` + `check:scss` + `check:i18n` + `test` (vitest) |
| `test` | vitest run (unit + component) |
| `e2e` | Playwright (incl. axe on every route at 360/1440, light/dark, en/ar) |
| `leaks` | `check-leaks`: assistant/tool names, lorem ipsum, `example.com`, placeholder phones, TODO without owner+issue |
| `check:placeholders` | lists every `placeholder: true` (content, media, testimonials) |
| `build:release` | `check` + `leaks` + `check:placeholders` (fail if any) + i18n strict + `build` with `/kit` removed |
| `images` | optimize-images |
| `credits` | regenerate `CREDITS` |
| `package` | `build:release` then zip the buyer package (no `.git`, no `assets/originals`, no `design/`, no `roadmap/`) |

Quality gates checked at the end of each page phase: axe 0 serious, Lighthouse mobile (manual now, LHCI later) Perf/A11y/BP ≥95, SEO 100, LCP <2s, CLS <0.05, home JS <150KB gzip (checked from the build output).

### Tests

- Unit (vitest): availability engine, date/timezone utils, schemas, rate limiter, contrast of every token pair, i18n key parity, JSON-LD builders.
- Component (vitest + Testing Library + jsdom): Button variants, BeforeAfter keyboard, Accordion, MonthCalendar states, BookingFlow step logic, TeamSwitcher.
- E2E (Playwright): booking happy path on a 360px phone in < 60s, slot-taken path, manage appointment inside/outside 24h, contact form, language switch keeps path, theme persists without flash, reduced motion hides loader, axe per route.

---

## 13. Risks and things to verify at setup

1. Next 16 APIs: read `node_modules/next/dist/docs` first (async `params`/`searchParams`, `proxy.ts`, `next lint` removal, caching defaults). Adjust this plan if anything differs, and say so.
2. Hash-only CSP with static pages (see §9).
3. next-intl version that supports Next 16 `proxy.ts`; pin it.
4. `next/font/local` with the Fraunces variable file keeping the SOFT axis (`font-variation-settings: "SOFT" 100`).
5. Home JS budget with the client leaves (loader, team switcher, sliders, booking peek): keep each leaf small, no animation library.

---

Next: on approval, phase 2–9 + handoff docs (step 3 of the brief), ending with `npm run check` green and a STOP.

---

## Changes during setup (2026-12-18)

Recorded in full in `docs/decisions.md`.

- Kit route is `/[locale]/kit` (not `/kit`) so it can be checked in RTL (D-10).
- 404 for unknown paths uses an `app/[locale]/[...rest]` catch-all calling `notFound()`.
- TypeScript 6.0.3 and ESLint 9.39.5 (peer limits of `eslint-config-next`) (D-09).
- CSP: hash-only script policy broke hydration (Next 16 inline RSC payload). Interim policy
  is `'self' 'unsafe-inline'` + SRI; OPEN (D-12).
- Fonts: Latin Fraunces/Figtree from the design bundle; Readex Pro and the verified SOFT axis
  need a download OK; OPEN (D-13).
- Clinic offsets follow runtime tz data (D-11).
