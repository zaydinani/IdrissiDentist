import { describe, expect, it } from "vitest";
import { parseConsent } from "@/lib/security/consent";
import { buildHeadScript } from "@/lib/security/theme-script";

describe("cookie consent", () => {
  it("reads only our cookie, and nothing means no choice yet", () => {
    expect(parseConsent("")).toBeNull();
    expect(parseConsent("other=1; idrissi-consent=analytics:1")).toEqual({ analytics: true });
    expect(parseConsent("idrissi-consent=analytics:0; x=2")).toEqual({ analytics: false });
    expect(parseConsent("not-idrissi-consent=analytics:1")).toBeNull();
  });
});

describe("head script", () => {
  it("only includes the intro switch when the loader is on", () => {
    expect(buildHeadScript({ intro: true })).toContain("data-intro");
    expect(buildHeadScript({ intro: false })).not.toContain("data-intro");
    expect(buildHeadScript({ intro: true })).toContain("prefers-reduced-motion");
  });
});
