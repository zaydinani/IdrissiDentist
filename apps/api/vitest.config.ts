import { defineConfig } from "vitest/config";

// API tests run against a real Postgres (npm run db:up → database idrissi_test), one file at a
// time because they share that database.
export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup-env.ts"],
    globalSetup: ["./tests/global-setup.ts"],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
