import { describe, expect, it } from "vitest";
import { bookingInputSchema, phoneSchema } from "@/lib/data/schemas";

const valid = {
  serviceId: "check-ups",
  practitionerId: "any",
  startsAt: "2026-12-21T08:00:00Z",
  fullName: "Nadia Amrani",
  phone: "06 12 34 56 78",
  consent: true,
  reminderLocale: "fr",
  website: "",
  startedAt: 1_700_000_000_000,
};

describe("form schemas", () => {
  it("accepts Moroccan and international phone numbers, normalised", () => {
    expect(phoneSchema.parse("06 12 34 56 78")).toBe("0612345678");
    expect(phoneSchema.parse("+34 612-345-678")).toBe("+34612345678");
    expect(phoneSchema.safeParse("12345").success).toBe(false);
  });

  it("requires name, phone and consent; email stays optional", () => {
    const parsed = bookingInputSchema.parse(valid);
    expect(parsed.email).toBeUndefined();
    expect(bookingInputSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(bookingInputSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(bookingInputSchema.safeParse({ ...valid, email: "" }).success).toBe(true);
  });

  it("limits the note to 300 characters and asks for a child's first name", () => {
    expect(bookingInputSchema.safeParse({ ...valid, note: "x".repeat(301) }).success).toBe(false);
    expect(bookingInputSchema.safeParse({ ...valid, forChild: true }).success).toBe(false);
    expect(
      bookingInputSchema.safeParse({ ...valid, forChild: true, childFirstName: "Yassine" }).success,
    ).toBe(true);
  });

  it("rejects emergencies online and filled honeypots", () => {
    expect(bookingInputSchema.safeParse({ ...valid, serviceId: "emergencies" }).success).toBe(
      false,
    );
    expect(bookingInputSchema.safeParse({ ...valid, website: "http://spam" }).success).toBe(false);
  });
});
