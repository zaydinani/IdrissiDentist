# Backend and dashboard: what's left (LATER)

What the dashboard and API round leaves for later, roughly by importance. Decisions taken while
building are in `docs/decisions-dashboard.md`.

## Before a real clinic uses it

- **Reused two-step codes.** A code stays valid for its 30-second window and can be used twice.
  Store the last used time step per user and refuse a repeat (RFC 6238 §5.2).
- **Hosting.** Deploy the API (Node 22) and Postgres 16 with backups, TLS, and the API reachable
  only from the website's server. Set strong `SESSION_SECRET`, `API_SHARED_SECRET` and
  `TOTP_ENCRYPTION_KEY` (production refuses the defaults).
- **Email.** Add a Resend key and a verified sender; without it, invites and reminders go to the
  API log.
- **WhatsApp reminders.** The reminder queue is built and logged, but nothing is sent on WhatsApp.
  Sending needs the WhatsApp Business API (Meta account, approved templates in EN/FR/AR).
- **Prisma audit findings.** `npm audit` shows 4 high findings through `prisma` → `effect`
  (dev tooling). Recheck when Prisma ships a fix or when moving to Prisma 7.
- **Scheduled jobs.** `npm run jobs -w apps/api` (reminders, message clean-up, retention, audit
  purge) must run from a scheduler (cron or the host's); every 15 minutes is enough for reminders.
- **Retention periods** in the privacy text and the jobs are placeholders: set them with the
  clinic and its legal adviser (law 09-08, CNDP declaration).

## Nice to have

- Docker on this computer: `wsl --update` would let `npm run db:up` use Docker Compose instead of
  the embedded Postgres.
- A CI workflow (GitHub Actions with a Postgres service) running `npm run check`, the API tests and
  both Playwright suites.
- Dashboard on phones: the screens were designed and checked at 1280 and 1024 only.
- Real-time updates (server-sent events) instead of the one-minute refresh on Today.
- Patient history across bookings: a patient is matched by phone and name today; a merge tool
  for duplicates (same person, different spelling).
