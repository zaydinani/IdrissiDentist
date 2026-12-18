# 01 — Client persona and brief

Project: `template-dental` (working slug, real name set in `02-mini-brand.md`)
Pipeline step: 1 of 12
Status: draft, waiting for owner confirmation
Date: 2026-12-15

> Fictional case study. The clinic, the dentist and every number below are invented so the template can be sold. No real client, no real patient, no real photo.

---

## 1. The case study in one line

A small dental clinic in Tangier asks Altio for a three-language site where patients can see services, practitioners and hours, and book a visit online, with a simple dashboard for the reception desk.

## 2. The client

| Field | Value |
|---|---|
| Owner | Dr. Salma Idrissi, general dentist, 38 |
| Associate | Dr. Youssef Bennani, orthodontist, two days a week |
| Team | 1 dental assistant, 1 receptionist (Khadija) |
| Clinic | 2 treatment rooms, first floor, central Tangier |
| Open since | 2019 |
| Hours | Mon–Fri 9:00–13:00 / 15:00–19:00, Sat 9:00–13:00 |
| Languages spoken | Darija, French, Arabic, some Spanish and English |
| Online today | Google Business profile, a Facebook page last updated in 2023 |
| Booking today | Phone calls and WhatsApp to the reception number |

### What she says

"Khadija spends the morning on the phone. Half the calls are the same three questions: are you open, do you take my insurance, how much is a cleaning. I want patients to find those answers alone and book a slot without calling."

### Her problems

1. Reception is overloaded with calls and WhatsApp messages during treatment hours.
2. Bookings live in a paper agenda and a WhatsApp chat. Double bookings happen.
3. No-shows: roughly 1 in 8 appointments, no reminder system.
4. Patients repeat the same questions: hours, insurance (AMO, CNOPS, private mutuelles), what a first visit costs, parking.
5. Emergency patients (toothache, broken tooth) don't know if they can come today.
6. The online presence looks abandoned, which hurts trust for new patients.

### Her goals (6 months after launch)

- 40% of new appointments booked online.
- Fewer repetitive calls; reception estimates time saved per day.
- No-shows under 1 in 15, through email reminders and a pre-filled WhatsApp reminder link.
- A clean, current site she is proud to send to patients.

## 3. The patients (who the site is for)

**Nadia, 34, working parent.** Books for herself and two kids. Uses her phone, often at night after work. Wants: open slots, which dentist sees children, insurance accepted. Fear: wasting a half day off work.

**Hamza, 27, toothache since yesterday.** Searches "dentiste urgence Tanger" on his phone. Wants: can I come today, what number to call, where exactly is it. Fear: pain, cost, being judged for not coming for years.

**Fatima, 52, MRE living in Spain.** Visits Tangier every summer and plans treatment around her trip. Reads French or Spanish more easily than Arabic. Wants: book weeks ahead, know how many visits a treatment takes, pay on site. Fear: starting treatment she can't finish before she leaves.

**Khadija, receptionist (dashboard user).** Not technical. Wants: today's agenda at a glance, confirm or cancel in one tap, block a time slot, see who hasn't confirmed. Fear: a system that makes her slower than paper.

## 4. The rule that shapes everything: no advertising

In Morocco, the dental code of ethics forbids direct and indirect advertising, and the Ordre des médecins-dentistes has been enforcing it against online promotion. So this template is **informational, not promotional**. Concretely:

- No discounts, promo prices, "offers", or "limited slots" urgency.
- No prices shown anywhere. Cost is explained at the clinic before treatment.
- No star ratings, no "best dentist in Tangier", no comparisons with other clinics.
- No links to or promotion of commercial products (toothbrush brands, whitening kits).
- Wording is factual: what a treatment is, how many visits it usually takes, what to expect.

**Owner decision (2026-12-15): two small, quiet trust sections are kept.**

- **Before/after:** one compact drag slider (before | after), on the services area only, not in the hero. Max 2–3 cases. Caption states the treatment and number of visits, no promise of results ("results vary from patient to patient").
- **Testimonials:** 3 short quotes about care and how the team made patients feel. No ratings, no claims about results. First name + initial only (Moroccan names).

Demo testimonials (EN source, FR/AR written natively later):

> "I was scared of the dentist for years. Dr. Idrissi explained every step before she started and checked on me the whole time."
> — Meryem B.

> "My son cried on his first visit. Now he asks when he can go back. They are so patient with children."
> — Anas E., parent

> "I booked from abroad before my summer trip. They planned my visits around my dates, and everything was ready when I arrived."
> — Fatima Z.

Guardrails so the template stays sellable and honest:

- Both sections are **in the demo and on by default**, with an on/off switch in `brand.config` (`showBeforeAfter`, `showTestimonials`) so a buyer can turn them off in one line.
- All demo testimonials and before/after images are `placeholder: true`. `build:release` fails until the buyer replaces them with real ones (playbook: no fake reviews ship).
- Before/after images: free-licence, mouth close-ups only, no identifiable faces. Buyer docs tell the real clinic it needs written patient consent for each case.
- The rest of the trust work is done with facts: qualifications, hours, insurance accepted, clear first-visit steps, a real map, a real phone number.

## 5. Scope (site + booking system + dashboard)

**Must have**

- Home, services (general care, children, orthodontics, emergencies), practitioners, the clinic (visit, access, parking), insurance and payment, FAQ, contact, legal set.
- Online booking with a calendar: choose service → practitioner (or "first available") → **month calendar showing which days have free slots** (full and closed days greyed out) → pick a day → pick a time → contact details → confirmation. Availability check and insert in one transaction. Statuses: pending, confirmed, active, completed, cancelled, no_show.
- Booking fields: full name and phone (required), email (optional), optional short note. Patients without email get a pre-filled WhatsApp confirmation/reminder sent by reception from the dashboard.
- Contact page with a simple message form, as the alternative to booking.
- Optional trust sections: before/after slider and 3 testimonials (see section 4).
- Emergency path visible on every page: "Toothache? Call now" + today's hours, with a WhatsApp fallback.
- Reminders: confirmation and reminder emails when an email was given; pre-filled wa.me link for reception in every case.
- Reception dashboard: day/week agenda, confirm/cancel/no-show, block slots, practitioner schedules, opening hours and closures. Staff log in with 2FA.
- Three languages from day one: EN source, FR, AR (RTL). No Spanish.
- Photos of real people: practitioners, reception team, and the clinic in use. Free-licence stock with real people, marked `placeholder: true` so the buyer replaces them with their own team photos.
- Payment: on site only (payOnSite). No card data, ever.

**Not in v1**

- Patient medical files, health history or treatment notes. The site stores only what booking needs.
- Online payment or deposits.
- Teleconsultation, patient accounts, reviews.

## 6. Data and privacy

Booking a dentist reveals health information, so the bar is higher than a shop:

- Collect the minimum: name, phone, optional email, service, slot, optional short note (max length, with a visible warning not to share medical details).
- Consent checkbox for data processing, logged.
- Data-request page (access, correction, deletion) in the legal set.
- The Moroccan data protection declaration to the CNDP (law 09-08) is an **owner-only task** for the real buyer, listed in the buyer docs. The template ships template text with a visible notice.

## 7. Voice

Calm, clear, reassuring. Short sentences. Explain, don't sell. Example:

> "Your first visit takes about 30 minutes. We check your teeth, take an X-ray if needed, and explain the options and the cost before anything starts."

Banned on top of the Altio list: best, painless (guaranteed), perfect smile, offer, promo, limited, cheap, luxury.

## 8. Success for the template (not the fictional clinic)

- Passes the swap test: does not look like Riva or Wildbloom, and does not look like a generic medical template (no stock blue-and-white with a tooth icon).
- A real Moroccan clinic could use it without breaking the advertising rules.
- Booking flow is done on a 360px phone in under 60 seconds.

## 9. Open questions for the owner

None blocking. See the questions for step 2 in chat.

## 10. Decisions (owner: Zayd, 2026-12-15) — log in decisions.md

| What | Why |
|---|---|
| Dental clinic, Tangier, no offers or promo tone | Fits the ethics code and the brand: calm, not salesy |
| No prices anywhere; patients book or use the contact page | Cost is explained in person; avoids ethics risk |
| Small before/after slider + 3 care-focused testimonials, both optional via `brand.config`, placeholder in demo | Adds human trust without turning into a promo clinic; buyer can switch off |
| Booking: calendar of available days → time slot | Patients pick the day that fits them |
| Name + phone required, email optional | Many patients won't give an email; WhatsApp covers reminders |
| No pack label; scope = site + booking + dashboard | The pack name doesn't change the build |
| Real people in photos (overrides playbook "no identifiable faces") | A clinic is about the people; stock with real people, buyer replaces with their own team |
| Before/after slider and testimonials on in the demo, switch kept | Owner wants both; switch lets a strict buyer turn them off |
| Languages EN/FR/AR only, no Spanish | Keep scope tight |

---

Next step: `02-mini-brand.md` (working name with domain/trademark check, palette, shape language, signature motif, photo style, voice sample, logo direction).
