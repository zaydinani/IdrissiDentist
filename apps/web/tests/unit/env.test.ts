import { describe, expect, it } from "vitest";
import { isStrongSecret, parseEnv } from "@/env";

describe("environment", () => {
  it("runs the demo with no variables at all", () => {
    const env = parseEnv({});
    expect(env.DATA_SOURCE).toBe("demo");
    expect(env.ENABLE_KIT).toBe(false);
  });

  it("treats empty values as unset", () => {
    expect(parseEnv({ DEMO_NOW: "", API_URL: "" }).DEMO_NOW).toBeUndefined();
  });

  it("refuses weak secrets in production with the API", () => {
    expect(() =>
      parseEnv({
        NODE_ENV: "production",
        DATA_SOURCE: "api",
        API_URL: "https://api.clinic.ma",
        API_SHARED_SECRET: "changeme",
      }),
    ).toThrow(/API_SHARED_SECRET/);
    expect(isStrongSecret("k8Zq2vN1xR7pL0wT5yH3cJ9mB6fD4gS8aE2u")).toBe(true);
  });
});
