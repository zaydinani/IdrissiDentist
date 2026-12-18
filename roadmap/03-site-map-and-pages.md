# 03 — Site map and pages

Project: `template-dental` — Cabinet Dentaire Dr. Idrissi
Pipeline step: 4 of 12 (playbook file name `03-site-map-and-pages.md`)
Status: draft, waiting for owner confirmation
Date: 2026-12-15
Inputs: `01-client-persona-and-brief.md`, `02-mini-brand.md`, `02b-design-brief-and-moodboard.md`

> File names follow the playbook: 01 persona, 02 mini brand, 03 site map, 00 code plan. The design brief + moodboard is `02b` so this file keeps its playbook name.

---

## 1. Site map at a glance

Every public route lives under `/[locale]` (`/en`, `/fr`, `/ar`). Slugs stay in English in all three languages (one route table, simpler i18n); page titles and content are translated.

```
/[locale]
├── /                         Home
├── /care                     Care (all treatments)
│   ├── /care/check-ups       Check-ups & cleaning
│   ├── /care/fillings        Fillings & root canals
│   ├── /care/children        Children's care
│   ├── /care/orthodontics    Orthodontics (braces, aligners)
│   ├── /care/crowns-implants Crowns, bridges & implants
│   └── /care/emergencies     Emergencies (toothache, broken tooth)
├── /team                     Our team
├── /first-visit              Your first visit
├── /clinic                   The clinic (visit, access, parking, map, hours)
├── /insurance                Insurance & payment
├── /faq                      FAQ
├── /contact                  Contact (form + details)
├── /book                     Booking flow (steps in one page)
│   └── /book/confirmed       Confirmation
├── /appointment/[token]      Manage my appointment (cancel / reschedule)
├── /legal/[doc]              privacy · terms · booking-terms · cookies · accessibility · notice
├── /legal/data-request       Data request form (access, correction, deletion)
├── /thank-you                After contact form
└── 404 · 500

/[locale]/admin               Reception dashboard (staff only, 2FA)
├── /admin/login · /admin/2fa · /admin/first-login
├── /admin                    Today
├── /admin/agenda             Week / day agenda
├── /admin/appointments       List + search
│   └── /admin/appointments/[id]
├── /admin/schedule           Hours, closures, blocked slots, practitioner days
├── /admin/services           Treatments, durations, who does them
├── /admin/messages           Contact form inbox
├── /admin/data-requests      Privacy requests queue
├── /admin/team               Staff accounts and roles
├── /admin/settings           Clinic info, toggles (before/after, testimonials), reminders
└── /admin/activity           Audit log

/kit                          Hidden component kit (not indexed, removed from release build)
```

Page count: 17 public page types (27 pages once the 6 care pages and 6 legal docs are counted) + 14 dashboard screens.

## 2. Everywhere (shared kit)

| Piece | Notes |
|---|---|
| Intro loader | First visit per session only. Smile line draws, screen unzips. Skip button. Off with reduced motion |
| Emergency bar | Top of every public page: "Toothache? Call now" · today's hours · Call · WhatsApp. Turns to "Closed now, opens 9:00" outside hours, phone still shown |
| Header | Wordmark (smile under "ss"), nav: Care · Team · First visit · Clinic · Insurance · FAQ, language switch (EN/FR/AR), theme toggle, **Book a visit** pill. Active link = smile underline |
| Phone menu | Full-screen sheet, big tap targets, Book + Call pinned at the bottom |
| Sticky phone bar | On phones, after scrolling past the hero: Book · Call · WhatsApp |
| Footer | Opens with the mirrored smile line. Contact, hours, address + map link, social, newsletter (with consent), legal links, language switch, "Payment at the clinic: cash, card", faint smile art |
| Cookie banner | Accept / Reject / Settings; no analytics before consent |
| Breadcrumbs | On care detail and legal pages |
| Toast | Success / error messages |

## 3. Public pages

Each section line: what it is · what it proves. All headlines carry one italic clay word with the smile underline on the main page headline only.

### Home `/`

1. **Hero** — "A calm visit, *explained* from the start." · Book a visit + Call the clinic · Dr. Idrissi in a tall arch photo · trust chips: AMO · CNOPS · mutuelles, open since 2019, languages spoken. Ends on the smile-line edge. *Proves: calm, clear, one action.*
2. **Next free days** — a live peek at the calendar: the next 5 days with free slots as pills, "Choose this day" jumps into the booking flow with the day picked. *Unique to this template; honest urgency from real data.*
3. **Care** — the 6 treatments as a row of small arches with a one-line plain explanation each; Emergencies tile in clay. *What they do, no selling.*
4. **How a visit goes** — not a generic 3-step row: one large arch photo with a short timeline beside it (arrive · we look and explain · you decide · we treat). *Fear handling.*
5. **Before / after** — one drag slider, 2–3 cases, caption with treatment and visits, "results vary". (Toggle in settings.)
6. **Meet the team** — two practitioner arch cards + a line on the assistant and reception. Link to Team.
7. **Testimonials** — 3 quotes about care, first name + initial, no stars. (Toggle in settings.)
8. **The clinic** — photo, address, hours today, parking line, map, "Get directions".
9. **FAQ preview** — 4 top questions (insurance, cost, first visit length, children's age), link to FAQ.
10. **Final band** — "Pick a day that suits you." Book a visit · Call · WhatsApp.

### Care `/care`

- Intro (headline + one paragraph: "We explain options and cost before anything starts").
- 6 treatment cards (arch thumbnail, name, plain one-liner, "usually 1–2 visits").
- "Not sure what you need? Book a check-up" band.

### Care detail `/care/[slug]` (one template, 6 pages)

1. Hero: treatment name, one-sentence plain explanation, Book this · Call.
2. **What it is** — short, plain words.
3. **What happens, step by step** — numbered, with how long each visit takes.
4. **How many visits** — typical range, honest ("depends on what we find").
5. **Who does it** — practitioner card(s).
6. **Before / after** — only on pages where it fits (crowns, orthodontics), if the toggle is on.
7. **Questions about this treatment** — 3–5 FAQs (FAQ JSON-LD).
8. Related care · booking band.
Emergencies page differs: Call now and WhatsApp first, "what to do until you get here", today's hours, no booking calendar push.

### Our team `/team`

- Intro: small team, who does what.
- Dr. Salma Idrissi — arch portrait, role, degrees and memberships (factual), languages, days at the clinic, "Book with Dr. Idrissi".
- Dr. Youssef Bennani — same, "Tuesdays and Thursdays".
- Assistant and reception — photo + names, what they help with.
- Smile-line section divider between people.

### Your first visit `/first-visit`

The anxiety page. Before you come (what to bring: ID, insurance card, previous X-rays) · when you arrive · in the chair (we explain first, you can stop us any time) · cost (explained before treatment, payment at the clinic) · after the visit · children's first visit · "Nervous? Tell us in your booking note." Booking band.

### The clinic `/clinic`

Photos in arches (waiting room, treatment room, reception) · address and map · getting here (taxi, tram/bus, parking nearby) · hours table with today highlighted, holidays/closures from the dashboard · accessibility (floor, lift or stairs: [template text]) · contact block.

### Insurance & payment `/insurance`

Insurance accepted (AMO/CNSS, CNOPS, private mutuelles) · how reimbursement works (we give you the forms) · payment at the clinic (cash, card) · "Cost is explained before treatment." · no price list (stated plainly).

### FAQ `/faq`

Grouped: Booking · Cost & insurance · First visit · Children · Emergencies · Privacy. Accordion, search box, FAQ JSON-LD. "Still a question? Contact us."

### Contact `/contact`

Form (name, phone, email optional, message, consent; honeypot + timing + per-IP limit) · details (phone, WhatsApp, email, address, hours) · map · "For appointments, booking online is faster." → Thank you page.

### Booking `/book` (one page, steps)

Step bar at the top, back always possible, choices kept if you go back.

1. **What for** — treatment cards (or "Check-up / not sure"). Emergencies card → call.
2. **Who** — practitioner cards or "First available".
3. **Which day** — month calendar: free days in sage, full days struck, closed days dimmed, today ringed; next/previous month; days fade in one after another.
4. **What time** — slots for that day grouped Morning / Afternoon as pills.
5. **Your details** — full name, phone (required), email (optional), "booking for a child?" toggle (child's first name), note (max 300 chars, "please don't share medical details here"), consent checkbox, language preference for reminders.
6. **Check and confirm** — summary card, edit links per line, Confirm.
7. **Confirmed** `/book/confirmed` — smile line draws in, "See you Tuesday", date/time/practitioner/address, add to calendar (.ics), get directions, "Manage my appointment" link, what to bring.

States: loading (skeleton calendar), no free days this month ("Next free day is 6 January" + jump), slot taken while you were booking ("Someone just took 10:30. Here are the closest times"), offline/error, server busy, invalid phone, success.

### Manage my appointment `/appointment/[token]`

From the link in the confirmation email/WhatsApp (single-use style token, expires after the appointment).
- Appointment card.
- **Reschedule** (opens day + time steps) and **Cancel** (asks for a reason, optional) — both only until 24h before.
- Inside 24h: buttons replaced by "Less than 24 hours left: please call the clinic" + Call / WhatsApp.
- States: cancelled, rescheduled, expired link, already past.

### Legal `/legal/[doc]` + `/legal/data-request`

Privacy · Terms of use · Booking terms (cancellation rule, no-shows) · Cookies · Accessibility · Legal notice, all [bracketed] template text with the visible notice. Data request form → admin queue.

### Thank you · 404 · 500

Thank you: smile line, "We'll reply within one working day", back home. 404: big soft "404", smile line upside down, links to Home / Book / Contact. 500: calm apology, Call / WhatsApp still shown.

## 4. Reception dashboard `/admin`

Look: same brand, calmer and denser; cream background, white panels, clay only for actions. Built for Khadija: big text, one tap per action, works on a tablet at the desk.

| Screen | What's on it |
|---|---|
| Login · 2FA · first login | Email + password, TOTP code, lockout message, first-login password change |
| **Today** | Date, counts (booked, confirmed, waiting confirmation, cancelled), timeline of today's appointments per practitioner, quick actions per row: Confirm · Arrived · Done · No-show · Cancel · WhatsApp reminder (pre-filled wa.me) · Call. Empty state with smile line |
| Agenda | Week and day views, columns per practitioner, drag to reschedule (with confirm), click a free slot to add a phone booking, blocked slots hatched |
| Appointments | Search by name/phone/date/status, filters, list; detail page with history (created, rescheduled, reminders sent), status buttons |
| Schedule | Weekly opening hours, practitioner working days, closures/holidays, block a slot or a half day, slot length per treatment |
| Services | Treatments: name per language, duration, which practitioners, shown online yes/no |
| Messages | Contact form inbox: unread/read, reply by phone/email/WhatsApp link |
| Data requests | Queue with status (new, in progress, done), due date |
| Team | Staff accounts, roles (owner, practitioner, reception), reset 2FA, deactivate |
| Settings | Clinic name, address, phones, hours text, social links, show before/after, show testimonials, reminder timing, booking window (how far ahead), cancel cutoff (24h) |
| Activity | Audit log: who did what, when |

Roles: owner (everything), practitioner (own agenda, read others), reception (agenda, appointments, messages; no team/settings).

## 5. SEO per page (summary)

Every page: title ≤60, description ≤155, canonical, hreflang en/fr/ar, Open Graph image (arch + smile line art, no faces). JSON-LD: `Dentist` (LocalBusiness) on home and clinic, `Physician`/`Person` on team, `FAQPage` on FAQ and care pages, `BreadcrumbList` on care and legal. Sitemap + robots; `/admin`, `/appointment/*`, `/book/confirmed`, `/kit` are `noindex` and out of the sitemap.

## 6. Where the smile line appears (check against step 2)

Loader · favicon · header wordmark · active nav · home headline · hero bottom edge · section dividers on Team · booking confirmation · Thank you · 404 · dashboard empty states · footer top edge and footer art.

## 7. Open questions for the owner

1. Dashboard languages: EN/FR/AR like the site, or FR + AR only for reception?
2. Newsletter in the footer: keep (needs consent and a sending service) or drop for a clinic?
3. Should patients be able to pick "First available" practitioner, or always choose one?
4. Booking window: how far ahead can patients book? Suggest 8 weeks.

---

Next step: **5 — Design round** (home page at 1240px first, rendered and reviewed full height, then 390/1440, light/dark, LTR/RTL).
