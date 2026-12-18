import { describe, expect, it } from "vitest";
import { detailErrors, emptyDetails } from "@/lib/booking/details";
import {
  bookQuery,
  parseBookSearch,
  resolveBookState,
  type BookServiceInfo,
} from "@/lib/booking/state";

const services: BookServiceInfo[] = [
  {
    id: "check-ups",
    practitionerIds: ["salma-idrissi"],
    durationMinutes: 30,
    bookableOnline: true,
  },
  {
    id: "orthodontics",
    practitionerIds: ["youssef-bennani"],
    durationMinutes: 30,
    bookableOnline: true,
    autoDentist: "youssef-bennani",
  },
  {
    id: "emergencies",
    practitionerIds: ["salma-idrissi"],
    durationMinutes: 20,
    bookableOnline: false,
  },
];
const window = { first: "2026-12-19", last: "2027-02-12" };
const resolve = (qs: string, details = false) =>
  resolveBookState(parseBookSearch(new URLSearchParams(qs)), services, window, details);

describe("booking URL state", () => {
  it("drops malformed values instead of failing", () => {
    expect(parseBookSearch(new URLSearchParams("step=99&treatment=nope&date=tomorrow"))).toEqual({
      step: 1,
    });
  });

  it("never runs ahead of the first missing choice", () => {
    expect(resolve("step=6&treatment=check-ups").step).toBe(2);
    expect(resolve("step=6&treatment=check-ups&dentist=any&date=2026-12-21").step).toBe(4);
    expect(resolve("step=6&treatment=check-ups&dentist=any&date=2026-12-21&time=10:00").step).toBe(
      5,
    );
    expect(
      resolve("step=6&treatment=check-ups&dentist=any&date=2026-12-21&time=10:00", true).step,
    ).toBe(6);
  });

  it("chooses Dr. Bennani for orthodontics and drops a dentist who doesn't do it", () => {
    expect(resolve("step=2&treatment=orthodontics&dentist=salma-idrissi").dentist).toBe(
      "youssef-bennani",
    );
    expect(resolve("step=2&treatment=check-ups&dentist=youssef-bennani").dentist).toBeUndefined();
  });

  it("keeps the emergency on step 1 and drops days outside the window", () => {
    expect(resolve("step=3&treatment=emergencies&dentist=any").step).toBe(1);
    const today = resolve("step=4&treatment=check-ups&dentist=any&date=2026-12-18&time=10:00");
    expect(today.date).toBeUndefined();
    expect(today.time).toBeUndefined();
  });

  it("builds the query back in a stable order", () => {
    expect(bookQuery({ step: 3, treatment: "check-ups", dentist: "any" })).toBe(
      "step=3&treatment=check-ups&dentist=any",
    );
  });
});

describe("booking details", () => {
  it("needs a name, a phone and consent", () => {
    expect(detailErrors(emptyDetails("en"))).toEqual({
      fullName: "required",
      phone: "required",
      consent: "required",
    });
  });

  it("checks the phone, the child's name and the note length", () => {
    const d = {
      ...emptyDetails("en"),
      fullName: "Nadia El Amrani",
      phone: "12",
      consent: true,
      forChild: true,
      note: "x".repeat(301),
    };
    expect(detailErrors(d)).toEqual({
      phone: "invalidPhone",
      childFirstName: "required",
      note: "tooLong",
    });
    expect(
      detailErrors({ ...d, phone: "06 12 34 56 78", childFirstName: "Sami", note: "" }),
    ).toEqual({});
  });
});
