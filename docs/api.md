# API reference (`apps/api`, v1)

Base path: `/api/v1`. JSON in and out, bodies up to 100 KB. All times are ISO 8601 in UTC; dates
(`YYYY-MM-DD`) and clock times (`HH:MM`) are clinic time, `Africa/Casablanca`.

## Conventions

**Errors.** Every error has one shape:

```json
{ "error": { "code": "slotTaken", "message": "That time was just taken.", "alternatives": [] } }
```

| Status | When                                                                  | Typical codes                                                                       |
| ------ | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 400    | Invalid input. `fields` maps each invalid field to its message.       | `invalid`, `tooFast`, `reasonRequired`                                              |
| 401    | Not signed in, wrong password or code, missing API key.               | `signedOut`, `stepMissing`, `wrongCredentials`, `wrongCode`, `badApiKey`            |
| 403    | Signed in, but the role may not do this, or the CSRF check failed.    | `forbidden`, `badOrigin`, `badCsrf`                                                 |
| 404    | Not found (also for a visit another dentist owns: no existence leak). | `notFound`                                                                          |
| 409    | A business rule refused it.                                           | `slotTaken`, `outOfWindow`, `tooLate`, `alreadyCancelled`, `past`, `badTransition`… |
| 410    | Invite expired.                                                       | `inviteExpired`                                                                     |
| 413    | Body over 100 KB.                                                     | `tooLarge`                                                                          |
| 423    | Account locked for 15 minutes after 5 failed sign-ins.                | `locked`                                                                            |
| 429    | Rate limit.                                                           | `tooManyRequests`                                                                   |
| 500    | Anything unexpected. Never a stack trace or internal message.         | `serverError`                                                                       |

**Pagination.** Lists take `?page=1` (12 rows a page) and return `{ items, page, pageSize, total }`.

**Health.** `GET /health` and `GET /api/v1/health` → `{ ok: true, db: "up" }`, or 503 when the
database is down.

## Public (`/api/v1/public`)

Called by the website's server only, never the browser: every call needs the `x-api-key` header
(`API_SHARED_SECRET`). The website forwards the visitor's address in `x-client-ip` for the
per-visitor form limit (10 per 10 minutes). Forms carry the honeypot field `website` and
`startedAt` (refused under 3 seconds).

| Method | Path                                                                     | What it does                                                                                          |
| ------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| GET    | `/site`                                                                  | Everything the pages need in one call: settings, hours, closures, team, services, clock.              |
| GET    | `/settings`                                                              | Public settings: clinic details, booking window, cutoff, feature switches.                            |
| GET    | `/services`                                                              | `{ items }`: names in EN/FR/AR, duration, online bookable, who does it.                               |
| GET    | `/practitioners`                                                         | `{ items }`: id, name, work days, bookable.                                                           |
| GET    | `/status?locale=`                                                        | Open now / closing soon / lunch / closed / holiday, next change and minutes left.                     |
| GET    | `/availability/days?serviceId=&practitionerId=&month=YYYY-MM`            | Free, full and closed days for the month calendar.                                                    |
| GET    | `/availability/times?serviceId=&practitionerId=&date=&includeTaken=0\|1` | Free times for one day (30-minute grid); taken ones when asked.                                       |
| GET    | `/availability/next?serviceId=&practitionerId=&count=`                   | The next free times, for booking bands.                                                               |
| POST   | `/bookings`                                                              | Books (status `pending`). 200 `{ ok, appointment: { appointment, token } }`; 409 with `alternatives`. |
| GET    | `/appointments/:token`                                                   | The visit behind a manage link, with its state: `upcoming`, `locked`, `cancelled`, `past`.            |
| POST   | `/appointments/:token/reschedule`                                        | `{ startsAt }`. Only more than 24 hours ahead (`tooLate` after).                                      |
| POST   | `/appointments/:token/cancel`                                            | `{ reason? }`. Only more than 24 hours ahead.                                                         |
| GET    | `/appointments/:token/ics`                                               | The visit as a calendar file (no patient name in it).                                                 |
| POST   | `/messages`                                                              | Contact form → reference `M-…`.                                                                       |
| POST   | `/data-requests`                                                         | Privacy request (see, correct, delete, object) → reference `D-…`, due in 30 days.                     |

Booking rules (shared code in `packages/shared/src/availability.ts`): no same-day online
booking, at most 8 weeks ahead, opening hours and the 13:00–15:00 lunch, closures, each dentist's
days, emergencies never online. The check and the insert run in one transaction behind a
clinic-wide advisory lock, and the database refuses overlapping open visits on its own
(exclusion constraint `Appointment_no_overlap`), so two requests for one time give exactly one
booking.

## Auth (`/api/v1/auth`)

Browser calls go through the website (`/api/auth/*` is rewritten here), so cookies stay
first-party. State-changing calls need the website's `Origin` and the `x-csrf-token` header
matching the `idr_csrf` cookie (double submit); session cookies are `httpOnly`,
`SameSite=Strict`, `Secure` in production. 30 attempts per network per 10 minutes.

| Method | Path                 | What it does                                                                      |
| ------ | -------------------- | --------------------------------------------------------------------------------- |
| GET    | `/me`                | The signed-in user and session stage (`password`, `setup`, `full`).               |
| POST   | `/login`             | Email + password → `next: "2fa"` (or straight in on a trusted computer).          |
| POST   | `/2fa`               | 6-digit code (±30 s, each code once) or a backup code; `trustDevice` for 30 days. |
| POST   | `/logout`            | Ends the session.                                                                 |
| GET    | `/invite/:token`     | Checks an invite link (410 when expired).                                         |
| POST   | `/first-login`       | Invite token + own password (12+ characters, not a common password).              |
| POST   | `/2fa/setup`         | QR code and secret for the authenticator app.                                     |
| POST   | `/2fa/setup/confirm` | First code → 10 backup codes, shown once.                                         |

Sessions last 8 hours and get a new id at every sign-in; 5 wrong passwords lock the account for
15 minutes.

## Dashboard (`/api/v1/admin`)

Signed in with both steps. Roles are checked on every route and again in the services: a
practitioner only sees and changes their own visits (others answer 404).

| Method | Path                                                | Roles                   | What it does                                                |
| ------ | --------------------------------------------------- | ----------------------- | ----------------------------------------------------------- |
| GET    | `/today`                                            | all                     | Today's visits, counts, needs-you list.                     |
| GET    | `/agenda?from=&to=`                                 | all                     | Visits per day and dentist.                                 |
| GET    | `/appointments?page=&status=&q=…`                   | all                     | Paginated list, today and upcoming first.                   |
| GET    | `/appointments/export.csv`                          | owner, reception        | Same filters, as CSV.                                       |
| GET    | `/appointments/:id`                                 | all                     | Detail, history, past visits.                               |
| POST   | `/appointments`                                     | all (practitioner: own) | Phone booking (confirmed, same day allowed, 5-minute grid). |
| POST   | `/appointments/:id/status`                          | all (practitioner: own) | `{ status, reason? }` along the status machine.             |
| POST   | `/appointments/:id/cancel`                          | all (practitioner: own) | `{ reason }`.                                               |
| POST   | `/appointments/:id/move`                            | all (practitioner: own) | `{ startsAt, practitionerId? }`.                            |
| PATCH  | `/appointments/:id/note`                            | all (practitioner: own) | Staff note.                                                 |
| GET    | `/search?q=`                                        | all                     | Patients and visits by name, phone, reference.              |
| GET    | `/booking-options`, `/free-times`                   | all                     | Data for the phone-booking form.                            |
| GET    | `/badges`                                           | all                     | Unread counts for the side menu.                            |
| GET    | `/messages`, POST `/messages/:id/status`            | owner, reception        | Contact messages.                                           |
| GET    | `/schedule`, PUT `/schedule/hours`                  | owner                   | Opening hours.                                              |
| PUT    | `/practitioners/:id/days`                           | owner                   | A dentist's work days.                                      |
| POST   | `/closures`, DELETE `/closures/:id`                 | owner                   | Holidays, days off, blocked hours.                          |
| GET    | `/services`, PATCH `/services/:id`                  | owner                   | Durations, online booking, order.                           |
| GET    | `/settings`, PATCH `/settings`                      | owner                   | Clinic details, window, cutoff, reminders, retention.       |
| GET    | `/team`, POST `/team/invite`                        | owner                   | Staff and invites (72-hour link).                           |
| POST   | `/team/:id/reset-2fa`, `/deactivate`, `/reactivate` | owner                   | Ends that person's sessions too.                            |
| GET    | `/data-requests`, POST `/data-requests/:id/step`    | owner                   | Privacy requests and their checklist.                       |
| GET    | `/data-requests/:id/export.json` / `.html`          | owner                   | Everything held on that patient.                            |
| POST   | `/data-requests/:id/delete-data`                    | owner                   | Deletes booking data after the typed confirmation.          |
| GET    | `/activity`, `/activity/export.csv`                 | owner                   | The append-only activity log.                               |

Visit actions (`POST /appointments`, `/status` to confirmed or cancelled, `/cancel`, `/move`)
also return `whatsappLink`: a `wa.me` link with the message already written in the patient's
reminder language, for the desk to send in one click.

**Statuses:** `pending → confirmed → active → completed`, plus `cancelled` and `no_show`
(`packages/shared/src/status.ts`). Every change writes the visit history and the activity log;
the database refuses UPDATE and DELETE on the log.

## Notifications and jobs

Patient emails (booking received, confirmed, moved, cancelled) and invites are written to the
`Outbox` table **in the same transaction** as the change, in the patient's language (EN/FR/AR,
`src/lib/templates.ts`). Nothing is sent inside a request. Without `RESEND_API_KEY` emails go to
the log (text hidden in production).

`npm run jobs` runs all three; `npm run jobs -- <name>` runs one. Each is safe to run twice.

| Job         | How often         | What it does                                                                         |
| ----------- | ----------------- | ------------------------------------------------------------------------------------ |
| `outbox`    | every 1–2 minutes | Sends what is due; retries after 2, 4, 8, 16 minutes, gives up after 5 tries.        |
| `reminders` | every 15 minutes  | Builds the reminder queue (10:00 the day before) and moves due ones to the outbox.   |
| `retention` | daily             | Deletes done messages after 6 months, anonymises old patients, purges old log lines. |
