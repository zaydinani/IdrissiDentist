import { describe, expect, it } from "vitest";
import { brand } from "@/brand.config";
import { brandSchema } from "@/lib/brand/schema";

describe("brand.config", () => {
  it("passes its schema", () => {
    expect(() => brandSchema.parse(brand)).not.toThrow();
  });

  it("rejects a phone number that is not E.164", () => {
    const broken = { ...brand, contact: { ...brand.contact, phone: "0539 00 00 00" } };
    expect(brandSchema.safeParse(broken).success).toBe(false);
  });
});
