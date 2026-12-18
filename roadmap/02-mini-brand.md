# 02 — Mini brand

Project: `template-dental`
Pipeline step: 2 of 12
Status: draft, waiting for owner confirmation
Date: 2026-12-15
Input: `01-client-persona-and-brief.md`

---

## 1. Working name

**Cabinet Dentaire Dr. Idrissi** (short form and wordmark: **Idrissi**)

- Named after the fictional owner, Dr. Salma Idrissi. This is how most Moroccan practices are named, and it fits the no-advertising rule: a name, not a slogan.
- Arabic: عيادة الدكتورة الإدريسي لطب الأسنان. The wordmark keeps "Idrissi" in Latin letters on /ar, like Riva.
- The buyer swaps the name in `brand.config` in one line.

**Rejected: Bassma.** The clearance check found BASMA, a dental aligner brand at basma.com with 30+ partner clinics in 12+ countries, plus Basma Aligners clinics in the UAE and Basma dental clinics in Egypt. Same field, same word: too close to sell safely.

**Clearance for Idrissi:** a common family name, so nobody can own it alone for dental services. Domain check (idrissi-dentaire.ma or similar) is not needed for the demo; the buyer uses their own domain. Logged as done.

## 2. Essence

> Care you can feel, explained calmly.

Three words: **GENTLE · CLEAR · ROOTED**

- Gentle: soft shapes, warm light, nothing sharp or clinical.
- Clear: every step explained, no jargon, no hidden surprises.
- Rooted: a Tangier practice, with Moroccan details in the shapes, not in clichés.

## 3. Palette

One accent: **clay**. Sage is a quiet background tone, never a second accent.
All pairs checked against WCAG AA (4.5:1 for text).

### Light (default)

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `page` | #FBF6EF | Warm cream page background | — |
| `surface` | #FFFFFF | Cards, forms, calendar | — |
| `surfaceSoft` | #E9EFE5 | Sage tint sections (FAQ, trust) | text 12.9:1 |
| `text` | #2B2520 | Warm near-black body text | on page 14.1:1 |
| `textMuted` | #6A5F55 | Captions, meta | on page 5.8:1 |
| `border` | #E6DCCF | Hairlines, inputs | — |
| `accent` | #A64B2E | Clay: buttons, links, the motif | on page 5.3:1 |
| `accentHover` | #86391F | Hover / pressed | white on it 8.0:1 |
| `onAccent` | #FFFFFF | Text on accent buttons | 5.7:1 |
| `sageDeep` | #4E6450 | Icons, small labels on cream | on page 6.0:1 |

### Dark

| Token | Hex | Contrast |
|---|---|---|
| `page` | #1C1916 | — |
| `surface` | #26221E | text on it 13.7:1 |
| `text` | #F4EEE6 | on page 15.2:1 |
| `textMuted` | #B5AA9E | on page 7.7:1 |
| `accent` | #E39276 | on page 7.2:1 |
| `onAccent` | #1C1916 | on accent 7.2:1 |
| `sageDeep` | #A9BFA7 | on page 8.9:1 |

Status colours (calendar and dashboard: free, full, closed, confirmed, cancelled) are defined in step 5, and must never rely on colour alone (label or icon too).

## 4. Typography

| Role | Font | Why |
|---|---|---|
| Display | **Fraunces** (soft axis on, light weights) | A soft serif with round terminals: warm, human, not clinical |
| Text | **Figtree** | Friendly, round, very readable on small screens |
| Arabic | **Readex Pro** (only loaded on /ar) | Round shapes that match Figtree's softness |

All self-hosted with `next/font`, OFL licences, listed in CREDITS. One italic accent word per headline, Fraunces italic.

## 5. Shape language

- **The arch.** Image frames, the hero photo and practitioner cards use a soft arched top, like a Tangier doorway. This is the layout's signature shape and what keeps it far from Riva's grid.
- Rounded radii: 12px inputs and small cards, 24px panels, full pill for buttons and calendar days.
- Soft shadows (warm, low, wide), no hard borders on cards.
- Generous white space, slow vertical rhythm. Nothing crowded.

## 6. Signature motif: the smile line

One hand-drawn, slightly uneven curve, as if drawn in one pen stroke in clay. It is a smile, and also the line of a gum and the curve of an arch.

**Owner decision (2026-12-15): the smile line is the brand's main thread, used across the site and animated.** This overrides the playbook's "3–5 places" rule; logged in the decisions log.

Where it appears:

1. **Intro loader (first visit only):** the smile line draws itself in clay on cream, then the screen opens along the line like a zipper/lips (top half slides up, bottom half slides down) and reveals the site.
2. **Favicon and app icon:** cream smile line on a clay arch.
3. **Hero bottom edge:** the hero ends on a hand-drawn smile-line divider instead of a straight edge.
4. **Footer top edge:** the same line, mirrored, opens the footer. Plus large faint footer art.
5. Under the italic accent word of each page headline.
6. Booking confirmation (draws in), dashboard empty states, 404 page.
7. Small accents: active nav link underline, section dividers, button hover underline on text links.

Animation rules (so "very animated" stays fast and accessible):

- Loader runs once per browser session (sessionStorage flag), total under 1.6s, with a "Skip" button and click-anywhere to skip.
- The page renders underneath from the start; the loader is an overlay, so it does not block content loading (LCP target still under 2s).
- Draw and open use `transform`/`opacity` only (the draw is a mask sliding off the line, not stroke animation).
- Everything turns off with `prefers-reduced-motion`: no loader, lines appear already drawn.
- Scroll-in reveals elsewhere: lines draw in as sections enter the viewport (IntersectionObserver), each once.

Guardrail: the line keeps one shape and one colour everywhere. More places is fine; variations (zigzags, different curves, multicolour) are not, or it stops reading as a signature.

## 7. Photo style

- Real people, warm natural light, cream and wood tones. Team at work, a dentist explaining something to a seated patient, reception greeting someone, a child in the chair with a parent nearby.
- No cold blue light, no drill close-ups, no needles, no models grinning at the camera.
- Mouth close-ups only in the before/after slider.
- Fixed ratios: arch hero 4:5, practitioner cards 3:4, wide clinic shots 16:9, before/after 4:3.
- Free-licence stock in the demo, all `placeholder: true` (see the brief).

## 8. Voice sample

> **A calm visit, explained from the start.**
> Book a time that suits you. On your first visit, Dr. Idrissi checks your teeth, explains what she sees, and tells you the options and the cost before anything begins.
> [Book a visit] [Call the clinic]

Banned words: best, painless, perfect smile, offer, promo, limited, cheap, luxury, revolutionary, seamless, unlock.
Buttons are verbs: Book a visit, Call the clinic, Choose this day, Confirm.

## 9. Logo direction

- **Wordmark:** "Idrissi" in Fraunces, soft and light, with the smile line drawn under the "ss". "Cabinet dentaire" in small Figtree caps above it.
- **Monogram:** a lowercase "i" inside an arch, for the dashboard header and app shortcuts.
- **Favicon:** the smile line in cream on a clay arch (the "i" is too thin to read at 16px).
- No tooth icon anywhere.

## 10. Swap test notes

- Must not look like Riva: no listing grid, no dark premium sections; arches and cream instead.
- Must not look like Wildbloom: check its palette and shapes in the design round. Warm and soft is shared ground, so the arch shapes and the clay-on-cream (not floral pink/green) are what set it apart.
- Must not look like a medical template: no blue, no white-only pages, no tooth icons, no stock smiling-to-camera photos.

## 11. To confirm and log

- Name: Cabinet Dentaire Dr. Idrissi (Bassma rejected, too close to BASMA).
- Clay accent on cream, sage background tone; light default, dark mode.
- Fraunces / Figtree / Readex Pro.
- Arch shape and the smile line motif.
- Smile line used widely (loader, favicon, hero bottom, footer top, headlines, states), animated, one shape and colour only.
- Emergency: "Toothache? Call now" bar, no same-day slots in the calendar.
- Patients can cancel or reschedule online until 24 hours before; after that they call.

---

Next step: `03` brief + moodboard (8–12 references with reasons).
