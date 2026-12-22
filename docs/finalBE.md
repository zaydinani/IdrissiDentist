# Backend: what's left

What the backend round leaves for later. Size: **S** under half a day, **M** one to three days,
**L** more. Decisions taken while building are in `docs/decisions-backend.md` and
`docs/decisions-dashboard.md`.

## MUST (before a real clinic uses it)

| Item                | Size | What to do                                                                                                                                                                                          |
| ------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting             | M    | Deploy the API (`apps/api/Dockerfile`, Node 22) and Postgres 16 with daily backups and TLS. Keep the API reachable only from the website's server. Run `npx prisma migrate deploy` on each release. |
| Production secrets  | S    | Set strong `SESSION_SECRET`, `API_SHARED_SECRET`, `TOTP_ENCRYPTION_KEY` (32 bytes, base64) on both servers. Production refuses weak or default values.                                              |
| Email               | S    | Add `RESEND_API_KEY` and a verified `MAIL_FROM` domain. Without them, the outbox writes emails to the log.                                                                                          |
| Scheduler           | S    | Run `npm run jobs -- outbox` every 1–2 minutes, `-- reminders` every 15 minutes and `-- retention` daily (cron or the host's scheduler).                                                            |
| Retention periods   | S    | Agree the retention months with the clinic and its legal adviser (law 09-08, CNDP declaration) and set them in Settings.                                                                            |
| Real clinic content | M    | Replace the demo details, photos and testimonials; `build:release` fails until they are gone.                                                                                                       |

## SHOULD

| Item                  | Size | What to do                                                                                                                                   |
| --------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| WhatsApp sending      | L    | WhatsApp Business API (Meta account, approved EN/FR/AR templates) behind the existing `Notifier` interface, so reminders send themselves.    |
| CI                    | M    | GitHub Actions with a Postgres service: `npm run check`, the API tests and both Playwright suites on every pull request.                     |
| Run the Docker files  | S    | Docker could not run on the build computer (broken WSL2). Build `apps/api/Dockerfile` and `docker compose up` once on a working Docker host. |
| Prisma audit findings | S    | `npm audit` shows high findings through `prisma` → `effect` (dev tooling). Recheck when Prisma ships a fix or when moving to Prisma 7.       |
| Error monitoring      | S    | Send unhandled errors (already logged, without patient data) to a monitoring service.                                                        |
| Outbox dead letters   | S    | A dashboard line for emails that failed 5 times, with a "send again" button.                                                                 |

## LATER

| Item                      | Size | What to do                                                                                                   |
| ------------------------- | ---- | ------------------------------------------------------------------------------------------------------------ |
| Real-time Today           | M    | Server-sent events instead of the one-minute refresh.                                                        |
| Duplicate patients        | M    | Patients are matched by phone and name; a merge tool for the same person spelled two ways.                   |
| Dashboard on phones       | M    | The screens were designed and checked at 1280 and 1024 only.                                                 |
| Password reset by email   | S    | Today the owner resets a teammate's two-step login; a self-service password link (template already written). |
| Move to `modules/` layout | M    | Only if the API grows: see decision B-01.                                                                    |
