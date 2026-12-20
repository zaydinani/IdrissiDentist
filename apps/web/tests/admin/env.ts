import { randomBytes } from "node:crypto";
import {
  addDays,
  toClinicDate,
  weekdayOf,
  zonedToUtc,
} from "../../../../packages/shared/src/dates";

/** The next Tuesday after today (both dentists work), 09:40 clinic time. */
function nextTuesdayMorning(): { date: string; instant: Date } {
  let date = addDays(toClinicDate(new Date()), 1);
  while (weekdayOf(date) !== 2) date = addDays(date, 1);
  return { date, instant: zonedToUtc(date, "09:40") };
}

const clock = nextTuesdayMorning();
const apiPort = 4100;
const webPort = 3200;
// A fresh secret per run: the production build refuses weak ones, and only these two test
// servers (both started from the config) need to know it.
const apiSecret = process.env.ADMIN_E2E_SECRET ?? randomBytes(32).toString("base64url");

export const ADMIN_E2E = {
  today: clock.date,
  now: clock.instant,
  apiPort,
  webPort,
  apiUrl: `http://127.0.0.1:${apiPort}`,
  webUrl: `http://localhost:${webPort}`,
  databaseUrl:
    process.env.E2E_DATABASE_URL ?? "postgresql://idrissi:idrissi_dev@127.0.0.1:5433/idrissi_e2e",
  apiEnv: {
    NODE_ENV: "development",
    PORT: String(apiPort),
    LOG_LEVEL: "warn",
    DATABASE_URL:
      process.env.E2E_DATABASE_URL ?? "postgresql://idrissi:idrissi_dev@127.0.0.1:5433/idrissi_e2e",
    WEB_ORIGIN: `http://localhost:${webPort}`,
    PUBLIC_SITE_URL: `http://localhost:${webPort}`,
    SESSION_SECRET: "e2e_session_secret_0123456789abcdefghij",
    TOTP_ENCRYPTION_KEY: Buffer.alloc(32, 9).toString("base64"),
    API_SHARED_SECRET: apiSecret,
    COOKIE_SECURE: "false",
    CLOCK_NOW: clock.instant.toISOString(),
    // Every test signs in fresh; the per-account lock still applies.
    AUTH_RATE_LIMIT: "1000",
  },
  webEnv: {
    DATA_SOURCE: "api",
    API_URL: `http://127.0.0.1:${apiPort}`,
    API_SHARED_SECRET: apiSecret,
    NEXT_PUBLIC_SITE_URL: `http://localhost:${webPort}`,
    FORM_RATE_LIMIT: "100",
  },
  password: "calm-desk-tangier-26",
  totpSecret: "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP",
  users: {
    owner: "salma@cabinet-idrissi.test",
    practitioner: "youssef@cabinet-idrissi.test",
    reception: "khadija@cabinet-idrissi.test",
  },
  tokens: {
    farAway: "demo-manage-far-away-0001-idrissi",
    inside24h: "demo-manage-inside-24h-0002-idrissi",
  },
} as const;
