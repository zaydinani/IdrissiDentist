# Motion (as built)

No new dependency. CSS first, transform/opacity only (including the individual `translate`,
`rotate` and `scale` properties), inside `motion-ok`, and off with `prefers-reduced-motion` or
the `/kit` "Reduce motion" switch (`<html data-reduce-motion>`, kept for the session).

## Shared foundation

| Piece                 | Where it lives                                 | What it does                                                                                                                                                                                                                |
| --------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RevealRoot`          | `components/ui/Reveal/RevealRoot.tsx`          | The one IntersectionObserver. Sets `data-inview` once; elements that arrive together get a stagger order in reading order (mirrored in Arabic). Effects: `rise`, `settle`, `fade`, `wiggle`, `lines`, `draw`, `grow`.       |
| First-paint reveals   | `data-reveal-now` on `HomeHero` and `PageHero` | Page tops animate from first paint in CSS, without waiting for scripts, so the largest paint is not held back. No cream panel over page-top photos.                                                                         |
| `MotionRoot`          | `components/layout/MotionRoot/MotionRoot.tsx`  | Scroll lean (max 2.5°, written only on arches on screen, eases back ~150 ms after scrolling stops, mirrored in RTL), loop guard, count-up, magnetic buttons. Mounted once in the layout; nothing runs with reduced motion.  |
| Arch wiggle           | `arch-wiggle` in `styles/base/_motion.scss`    | rotate −3° → 2° → 0°, scale 0.9 → 1.03 → 1, 700 ms, 70 ms stagger. Every `Arch` (opt out with `motion="none"`), date badges, about-sentence arch, testimonial initials, scroll-to-top arch.                                 |
| Arch hover + parallax | `[data-arch]` rules in `_motion.scss`          | Hover (fine pointers): frame lifts 4 px, photo scales inside it. Parallax: `animation-timeline: view()` moves the photo −5 % → 5 % inside the frame, in `@supports`, static elsewhere. Photos arrive through a cream panel. |
| Breathing edges       | `SmileLine` `breathe`                          | scaleY 1 → 1.25 → 1 over 6.5 s from the attached edge, non-scaling stroke. Footer edge draws in first, then breathes.                                                                                                       |
| Loop guard            | `MotionRoot`                                   | Loops (`data-loop`) run only on screen and in a visible tab, at most two at once: open-now dot, then hero edge, then badge.                                                                                                 |
| Count-up              | `StatGrid` + `MotionRoot`                      | Plain numbers count once when revealed (years from value − 30). The server renders the final value; screen readers get a hidden copy.                                                                                       |
| Opening status        | `lib/utils/opening-status.ts`, `OpeningStatus` | Pure `getOpeningStatus(now, schedule, locale)` in Africa/Casablanca; client leaf with a minute-aligned clock that pauses in hidden tabs; static weekly line before mount; live region only on a state change.               |

## Where each effect goes

- **Every page:** headline lines rise (90 ms apart), the clay word last with its smile drawing;
  arches wiggle in rows; photos come through a cream panel; linked cards lift with a warm shadow
  (pseudo-element opacity); arrows after button labels slide 4 px; primary pills are magnetic
  and press in; the nav underline wipes in on hover; FAQ answers slide down as "+" turns to "×".
- **Home:** the hero waits under the intro loader and starts the moment the zipper opens
  (`data-intro-open`); the badge's dashed ring turns once per 40 s (the text stays upright);
  hero edge breathes; stats count up.
- **Booking:** steps slide in from the side you move towards (mirrored in Arabic); calendar
  days fade in one after another; the chosen time pops; the confirmation smile draws.
- **Extras:** paper grain (160 px WebP tile drawn by `scripts/grain.mjs`); desktop cursor (clay
  dot, ring over links and buttons, "Drag" over the before/after slider, text caret kept in
  fields); reading-progress smile on Care, Legal and Privacy (`animation-timeline: scroll()`,
  hidden where unsupported); scroll-to-top arch at the footer edge (a plain `#top` link); 404
  smile turns into a real smile on hover or tap; phone bar tucks away while scrolling down.
- **Page transitions:** React `<ViewTransition>` around the page content (cross-fade) and the
  care photo morphing into the treatment hero (`share="morph"`). No flag needed in Next 16.5.
- **Dashboard:** not built yet; its motion comes with it.

## Measured (production build, Playwright, 412×823, 4× CPU slowdown, slow 4G)

| Page                 | LCP before → after | CLS before → after | Blocking time before → after |
| -------------------- | ------------------ | ------------------ | ---------------------------- |
| `/en`                | 7.7 s → 4.0 s      | 0.003 → 0.002      | 242 → 370 ms                 |
| `/en/care`           | 4.4 s → 1.4 s      | 0.012 → 0.010      | 228 → 206 ms                 |
| `/en/care/check-ups` | 7.7 s → 2.4 s      | 0.003 → 0.000      | 238 → 208 ms                 |
| `/en/team`           | 3.6 s → 4.6 s      | 0.023 → 0.023      | 243 → 247 ms                 |
| `/en/clinic`         | 4.3 s → 4.6 s      | 0.003 → 0.000      | 269 → 247 ms                 |
| `/en/book`           | 1.2 s → 1.9 s      | 0.015 → 0.013      | 546 → 539 ms                 |
| `/en/faq`            | 1.2 s → 1.3 s      | 0.003 → 0.000      | 240 → 184 ms                 |
| `/ar`                | 7.4 s → 3.7 s      | 0.150 → 0.000      | 291 → 267 ms                 |

"Before" is the photos-round commit (72bac82). LCP on this throttled profile is mostly the photo
download. Team and Clinic stay slower than before (their page-top arch fades in with the wiggle).
Lighthouse mobile scores for every key page are in `docs/project-status.md` §4.

New client JS: about 7 KB gzip for the motion layer (reveal observer, lean, loop guard, count-up,
magnetic, cursor) and about 10 KB for the opening status chunk, within the 50 KB own-code budget
(D-17, D-30). Home sends 229 KB of JS in total, framework included.
