import { execSync } from "node:child_process";
import path from "node:path";
import { ADMIN_E2E } from "./env";

/**
 * Fresh e2e database before every run: `npm run db:up` starts Postgres and creates
 * idrissi_e2e if needed, then migrations and the demo seed for the pinned day.
 */
export default async function globalSetup() {
  // Playwright runs from apps/web (npm run e2e:admin).
  const api = path.resolve(process.cwd(), "../api");
  const env = { ...process.env, ...ADMIN_E2E.apiEnv };
  const run = (command: string) => execSync(command, { cwd: api, env, stdio: "inherit" });
  run("node scripts/db-up.mjs");
  run("npx prisma migrate deploy");
  run("npx tsx scripts/seed.ts --reset");
}
