import { defineConfig, devices } from "@playwright/test";
import { ADMIN_E2E } from "./tests/admin/env";

/**
 * Dashboard end-to-end tests: the real API on its own database (idrissi_e2e, reseeded before
 * every run) and the website built in API mode. One worker, because every test shares that
 * database. The clock is pinned (API CLOCK_NOW + browser clock) to the next Tuesday morning,
 * so a run on a Sunday or at night still has a working day to test.
 */
export default defineConfig({
  testDir: "./tests/admin",
  globalSetup: "./tests/admin/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: ADMIN_E2E.webUrl,
    trace: "retain-on-failure",
    timezoneId: "Africa/Casablanca",
    locale: "en-GB",
  },
  projects: [
    {
      name: "desktop-1280",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 860 } },
    },
  ],
  webServer: [
    {
      command: "npx tsx src/server.ts",
      cwd: "../api",
      url: `${ADMIN_E2E.apiUrl}/health`,
      reuseExistingServer: process.env.ADMIN_E2E_REUSE === "1",
      timeout: 60_000,
      env: ADMIN_E2E.apiEnv,
    },
    {
      command: `node tests/admin/wait-api.mjs ${ADMIN_E2E.apiUrl}/health && npx next build && npx next start -p ${ADMIN_E2E.webPort}`,
      url: `${ADMIN_E2E.webUrl}/en`,
      reuseExistingServer: process.env.ADMIN_E2E_REUSE === "1",
      timeout: 400_000,
      env: ADMIN_E2E.webEnv,
    },
  ],
});
