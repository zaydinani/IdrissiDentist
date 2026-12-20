import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/env";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  SESSION_SECRET: "dev_only_session_secret_change_me_0123456789",
  TOTP_ENCRYPTION_KEY: "ZGV2X29ubHlfdG90cF9rZXlfMzJfYnl0ZXNfbG9uZyE=",
  API_SHARED_SECRET: "dev_only_api_shared_secret_0123456789abcdef",
};

describe("environment", () => {
  it("accepts the example values in development", () => {
    expect(parseEnv({ ...base, NODE_ENV: "development" }).PORT).toBe(4000);
  });

  it("refuses weak or default secrets in production", () => {
    expect(() => parseEnv({ ...base, NODE_ENV: "production" })).toThrow(
      /SESSION_SECRET|API_SHARED_SECRET|TOTP_ENCRYPTION_KEY/,
    );
  });

  it("accepts strong secrets in production", () => {
    const env = parseEnv({
      NODE_ENV: "production",
      DATABASE_URL: base.DATABASE_URL,
      SESSION_SECRET: "Xq7#mL2vR9pZ!kW4tY8nB3cF6hJ1sD5gA0eU",
      API_SHARED_SECRET: "Pz4@nV8rT2mK6wQ9xC1bL5hG3jF7dS0aY",
      TOTP_ENCRYPTION_KEY: Buffer.alloc(32, 9).toString("base64"),
    });
    expect(env.COOKIE_SECURE).toBe(true);
  });

  it("refuses a frozen clock in production", () => {
    expect(() =>
      parseEnv({
        NODE_ENV: "production",
        DATABASE_URL: base.DATABASE_URL,
        SESSION_SECRET: "Xq7#mL2vR9pZ!kW4tY8nB3cF6hJ1sD5gA0eU",
        API_SHARED_SECRET: "Pz4@nV8rT2mK6wQ9xC1bL5hG3jF7dS0aY",
        TOTP_ENCRYPTION_KEY: Buffer.alloc(32, 9).toString("base64"),
        CLOCK_NOW: "2026-12-18T08:32:00Z",
      }),
    ).toThrow(/CLOCK_NOW/);
  });
});
