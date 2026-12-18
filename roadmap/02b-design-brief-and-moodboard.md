# 03 — Design brief + moodboard

Project: `template-dental` — Cabinet Dentaire Dr. Idrissi
Pipeline step: 3 of 12
Status: draft, waiting for owner confirmation
Date: 2026-12-15
Inputs: `01-client-persona-and-brief.md`, `02-mini-brand.md`, visual board (https://claude.ai/artifact/3kiK6Mm61jHWjdHXcWCFkF)

---

## Part A — Design brief

### What the design must do

A worried patient on a phone should feel calmer within 5 seconds, understand what the clinic does, and be able to book or call without hunting.

### First screen (home hero) must show

| Requirement (playbook) | How we do it |
|---|---|
| One value promise | "A calm visit, explained from the start." |
| One primary action | **Book a visit** (clay pill). Secondary: Call the clinic |
| Early trust signal | Dr. Idrissi named + photo in an arch, years open, insurance accepted (AMO, CNOPS, mutuelles) |
| Risk reversal | "Options and cost explained before anything begins" + free online cancel up to 24h before |
| Objection handling | Fear: gentle tone, "we explain every step". Cost: explained in person. Time: pick your day online |
| Honest urgency | None invented. Only real data: "Next free day: Tuesday 17" from the calendar |
| Transparent pricing | No prices (ethics rule), stated plainly: cost explained at the clinic before treatment |
| Local reason | Central Tangier, map, parking, hours, languages spoken (Darija, FR, AR, ES, EN) |
| WhatsApp fallback | Emergency bar: "Toothache? Call now" + WhatsApp, on every page |

### Mood in three lines

- Feels like a calm riad courtyard, not a hospital corridor.
- Warm light, soft curves, lots of air; one clay accent that guides the eye to actions.
- Very animated, but gentle: things draw, rise and settle, never bounce or flash.

### Motion direction

- Intro loader: smile line draws, screen unzips (see step 2).
- Headlines rise line by line; images settle from a slight zoom; arches reveal from the bottom up.
- Smile lines draw in as sections enter the screen.
- Calendar days fade in one after another when a month loads.
- All `transform`/`opacity`, all off with reduced motion, each runs once.

### Things to avoid (anti-references)

- Blue-and-white medical templates with tooth icons and stock models grinning at the camera.
- Promo clinic sites: prices, "offers", countdowns, star ratings, "best dentist" claims.
- Riva's layout rhythm (listing grids, dark premium sections) and Wildbloom's floral palette.
- Video heroes, GIFs, autoplay carousels.

---

## Part B — Moodboard (10 references)

Rule: we borrow ideas, never layouts or code. Templates on this list are competitors: study, don't copy.

### Dental sites

**1. Tend — hellotend.com**
Why: the best-known example of dentistry that doesn't feel scary. Warm serif headlines, real people in real rooms, emergency info easy to reach.
Take: tone of voice and photo direction (real team, real spaces).
Leave: their bright colours and video.

**2. Dentologie — dentologie.com**
Why: a soft, quiet palette where the buttons and photos stand out because everything else is calm.
Take: how a soft background makes one accent (our clay) do all the work.

**3. Arbor: A Dental Concept (case study by Studio Eighty Eight, s8e8.com)**
Why: feels like a design studio, not a clinic. Airy layout, refined type, slow rhythm.
Take: spacing and section rhythm.
Leave: the dark palette.

**4. Dental Design Studio (featured in s8e8.com "Best Dental Practice Websites")**
Why: rounded, unusual photo frames give a plain layout personality.
Take: proof that shaped photo frames work for a clinic. Ours are arches.

**5. Luka Dental Care (DesignRush, by Kreate)**
Why: rounded elements, friendly but not childish headlines, very readable body text. Reduces anxiety without looking like a kids' site.
Take: the balance between warm and professional.

### Templates (competitors, study only)

**6. Merenvale — Framer marketplace**
Why: a calm, plain-spoken template for a small dental studio that explains treatment before anyone calls. Same idea as our informational, no-advertising approach.
Take: how it explains treatments simply. Check what it lacks (booking calendar, dashboard, Arabic/RTL): that's our edge.

**7. Lumident — Framer marketplace**
Why: "editorial, not clinical", with rich motion: headlines rise line by line, images settle from a gentle zoom, grids stagger in on scroll.
Take: the motion vocabulary for our "very animated" brief.
Leave: anything that looks like their layout.

### Moroccan architecture (shape and warmth)

**8. Maison Brummell Majorelle, Marrakech (Bergendy Cooke + Amine Abouraoui Architects)**
Why: arches everywhere, stripped down to a few basic shapes, neutral plaster that shows every curve.
Take: the arch as a modern, simple shape, not decoration. Source of our photo frames.

**9. Riad No. 37, Marrakech**
Why: calm neutrals and warm browns with tadelakt plaster; Moroccan without clichés.
Take: palette warmth and texture feeling for backgrounds and photo choice.

**10. Amanjena (Aman), Marrakech**
Why: earthen walls, arches, courtyards, designed around wellbeing and peace.
Take: the feeling we want: a place that lowers your heart rate.

### Booking behaviour (not visual)

Also checked, for how Moroccan patients already book: DabaDoc (dabadoc.com), the Moroccan doctor booking platform, and Doctolib (used by MRE patients in France). Patients know "pick a day, pick a slot". We keep that model, made warmer and simpler.

---

## Part C — What we take into the design round

1. Arch frames + cream/clay palette + soft serif = calm riad feeling (8, 9, 10, 2).
2. Real people, real rooms, warm light (1).
3. Airy spacing, slow rhythm, one accent (2, 3).
4. Plain explanations of treatments, no selling (6).
5. Gentle, rich motion: rise, settle, draw, unzip (7 + our smile line).
6. Familiar booking pattern, warmer look (DabaDoc / Doctolib).

## To confirm

- The 10 references and the anti-references.
- Motion direction.
- Then step 4: site map and pages.
