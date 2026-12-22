import { execSync } from "node:child_process";

/**
 * Brings the test database (idrissi_test, started by `npm run db:up`) to the latest schema
 * once per run; each test file then wipes and refills it with resetDb().
 */
export default function globalSetup() {
  execSync("npx prisma migrate deploy", {
    stdio: "ignore",
    env: {
      ...process.env,
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ??
        "postgresql://idrissi:idrissi_dev@127.0.0.1:5433/idrissi_test",
    },
  });
}
