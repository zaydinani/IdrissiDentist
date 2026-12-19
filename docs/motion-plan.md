# Motion plan (DRAFT, waiting for owner OK)

No new dependency. Everything is CSS first, transform/opacity only, inside `motion-ok`, and off
with `prefers-reduced-motion`.

## Shared foundation (step 3, all shown in `/kit` with a reduced-motion toggle)

| Piece                               | Where it lives                                             | What it does                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RevealRoot` (extended)             | `components/ui/Reveal`                                     | The one IntersectionObserver that exists today. Gains named effects through `data-reveal="rise \| settle \| wiggle \| draw \| curtain \| count"` and `--reveal-i` for staggers. Each element runs once, then is unobserved.                                                                                                                                                                             |
| `useScrollLean` → `ScrollLean` leaf | `lib/motion/scroll-lean.ts`                                | One passive scroll listener + one rAF per frame writes `--lean` (−3°…3°) on `<html>`, easing back to 0 about 150 ms after scrolling stops. Arches read it with `rotate: calc(var(--lean) * 1deg)`. Mirrored in RTL. Skipped on reduced motion.                                                                                                                                                          |
| Arch wiggle                         | `arch-wiggle` keyframes in `styles/abstracts/_motion.scss` | rotate −3° → 2° → 0°, scale 0.9 → 1.03 → 1, 700 ms, 70 ms stagger per arch in a row.                                                                                                                                                                                                                                                                                                                    |
| Arch photo hover + parallax         | `Arch` / `Media` styles                                    | Hover: image scales 1.05 inside the frame, frame lifts 4 px. Parallax: `animation-timeline: view()` moves the image −6 % → 6 % inside the frame, in `@supports`, static elsewhere.                                                                                                                                                                                                                      |
| Breathing smile edges               | `SmileLine` `breathe` prop                                 | scaleY 1 → 1.25 → 1, 6.5 s ease-in-out, `vector-effect: non-scaling-stroke`. Footer edge: draws in once, then breathes.                                                                                                                                                                                                                                                                                 |
| Loop guard                          | `lib/motion/loops.ts`                                      | Pauses every loop when the tab is hidden or the element is off-screen (`animation-play-state` via a data attribute), and caps visible loops at 2 (priority: open-now dot, hero edge, badge).                                                                                                                                                                                                            |
| `CountUp` leaf                      | `components/ui/Stat`                                       | Counts once when visible, rAF, 900 ms ease-out. Server renders the final number, so no layout shift and nothing wrong without JS.                                                                                                                                                                                                                                                                       |
| `Magnetic` leaf                     | `components/ui/Button`                                     | Primary pills follow the pointer up to 6 px (fine pointers only), press-in on click (scale 0.97).                                                                                                                                                                                                                                                                                                       |
| `getOpeningStatus()`                | `lib/utils/opening-status.ts`                              | Pure function on top of today's `lib/data/opening.ts` (lunch break, closures, holidays). Returns state, next change and minutes left. `OpeningStatus` client leaf replaces `OpenNow`: minute-aligned timer, paused when hidden, same-size static line before mount, `aria-live="polite"` only on a state change. Full vitest list from the brief, FR and AR plurals via `Intl.PluralRules` in messages. |

## Where each effect goes (step 4)

- **Every page:** headline lines rise with a 90 ms stagger, the italic clay word last with its
  smile underline drawing; photos come in through a cream curtain panel (`translateX` on the
  panel); cards lift with a warm shadow; link arrows slide 4 px; the active nav underline draws,
  and draws on hover.
- **Home:** hero after the loader (the loader dispatches `intro:done`, the hero starts on that
  or right away if no loader); badge turns once per 40 s; hero bottom edge breathes; about-sentence
  arch pills, care bento, team arches wiggle in rows; stats count up; FAQ "+" turns into "×" with
  a smooth open (grid-rows trick is layout, so the panel content fades and rises instead).
- **Care / treatment / team / clinic:** arch rows wiggle; arch photos parallax; timed steps and
  time bar grow (`scaleX`).
- **Booking:** steps slide sideways by direction (mirrored in Arabic); calendar days fade in one
  after another (12 ms each, capped); the chosen time pill pops; confirmation smile draws.
- **Dashboard:** status chips cross-fade, rows slide in, counters, smile-line empty states.
- **Extras:** paper grain (one static 8 KB WebP tile at 4 % opacity on the page background);
  custom desktop cursor (fine pointer only, hidden on touch and reduced motion, "Drag" over the
  before/after slider); scroll-progress smile in the header on Care, Legal and Privacy
  (`animation-timeline: scroll()`, hidden where unsupported); scroll-to-top arch near the footer;
  404 smile flips to a real smile on hover or tap; sticky phone bar shows after the hero, hides
  on scroll down, returns on scroll up; loader handoff as above.

## Page transitions

Next 16.5 needs **no experimental flag** for view transitions any more
(`experimental.viewTransition` was removed in 16.3; React 19.3's `<ViewTransition>` is
available). Proposal: a 250 ms cross-fade for every navigation, plus the arch photo morphing from
a Care card into the treatment page hero (`viewTransitionName` per treatment). Browsers without
the API just navigate normally.

## Budget

Estimated new client JS: about 6–8 KB gzip in total (scroll-lean, loop guard, count-up,
magnetic, cursor, opening status). All loops pause off-screen. CLS stays 0: every animation
starts from the final layout and only moves transform/opacity.
