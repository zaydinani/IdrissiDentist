import { describe, expect, it } from "vitest";
import {
  bookingWindow,
  monthAvailability,
  nextFreeDays,
  slotsForDay,
  type AvailabilityContext,
} from "@/lib/data/availability";
import type { Practitioner, Service } from "@/lib/data/schemas";
import { zonedToUtc } from "@/lib/utils/dates";

const photo = {
  src: "/images/x",
  alt: "Photo",
  width: 3,
  height: 4,
  ratio: "3:4" as const,
  placeholder: true,
  widths: [],
};
const person = (id: string, workDays: number[]): Practitioner => ({
  id,
  name: id,
  role: "",
  bio: "",
  languages: [],
  workDays,
  bookable: true,
  photo,
  placeholder: true,
});

const checkup: Service = {
  id: "check-ups",
  name: "Check-up",
  summary: "",
  durationMinutes: 30,
  typicalVisits: "",
  practitionerIds: ["idrissi"],
  bookableOnline: true,
  order: 1,
};
const ortho: Service = { ...checkup, id: "orthodontics", practitionerIds: ["bennani"] };
const emergency: Service = { ...checkup, id: "emergencies", bookableOnline: false };

// Friday 18 Dec 2026, 10:00 in Tangier.
const now = zonedToUtc("2026-12-18", "10:00");
const ctx = (overrides: Partial<AvailabilityContext> = {}): AvailabilityContext => ({
  hours: {
    "0": [],
    "1": [
      { start: "09:00", end: "13:00" },
      { start: "15:00", end: "19:00" },
    ],
    "2": [
      { start: "09:00", end: "13:00" },
      { start: "15:00", end: "19:00" },
    ],
    "3": [
      { start: "09:00", end: "13:00" },
      { start: "15:00", end: "19:00" },
    ],
    "4": [
      { start: "09:00", end: "13:00" },
      { start: "15:00", end: "19:00" },
    ],
    "5": [
      { start: "09:00", end: "13:00" },
      { start: "15:00", end: "19:00" },
    ],
    "6": [{ start: "09:00", end: "13:00" }],
  },
  closures: [],
  practitioners: [person("idrissi", [1, 2, 3, 4, 5, 6]), person("bennani", [2, 4])],
  busy: [],
  now,
  windowWeeks: 8,
  ...overrides,
});

describe("availability", () => {
  it("never offers same-day slots and stops after the booking window", () => {
    expect(
      slotsForDay(ctx(), { service: checkup, practitionerId: "any", date: "2026-12-18" }),
    ).toEqual([]);
    const { first, last } = bookingWindow(now, 8);
    expect(first).toBe("2026-12-19");
    expect(last).toBe("2027-02-12");
    expect(
      slotsForDay(ctx(), { service: checkup, practitionerId: "any", date: "2027-02-13" }),
    ).toEqual([]);
  });

  it("cuts opening hours into slots of the treatment length", () => {
    const monday = slotsForDay(ctx(), {
      service: checkup,
      practitionerId: "any",
      date: "2026-12-21",
    });
    expect(monday).toHaveLength(16); // 8 morning + 8 afternoon half-hours
    expect(monday[0]?.time).toBe("09:00");
    expect(monday[0]?.period).toBe("morning");
    expect(monday.at(-1)?.time).toBe("18:30");
    expect(monday.at(-1)?.period).toBe("afternoon");
    const saturday = slotsForDay(ctx(), {
      service: { ...checkup, durationMinutes: 60 },
      practitionerId: "any",
      date: "2026-12-19",
    });
    expect(saturday.map((s) => s.time)).toEqual([
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
    ]);
  });

  it("closes Sundays and holidays, and respects practitioner days", () => {
    expect(
      slotsForDay(ctx(), { service: checkup, practitionerId: "any", date: "2026-12-20" }),
    ).toEqual([]);
    const holiday = ctx({ closures: [{ date: "2027-01-11", reason: "Holiday" }] });
    expect(
      slotsForDay(holiday, { service: checkup, practitionerId: "any", date: "2027-01-11" }),
    ).toEqual([]);
    expect(
      slotsForDay(ctx(), { service: ortho, practitionerId: "any", date: "2026-12-21" }),
    ).toEqual([]); // Monday
    expect(
      slotsForDay(ctx(), { service: ortho, practitionerId: "any", date: "2026-12-22" }).length,
    ).toBeGreaterThan(0); // Tuesday
  });

  it("removes booked time and keeps emergencies off the calendar", () => {
    const busy = [
      {
        practitionerId: "idrissi",
        startsAt: zonedToUtc("2026-12-21", "09:00").toISOString(),
        endsAt: zonedToUtc("2026-12-21", "10:00").toISOString(),
      },
    ];
    const slots = slotsForDay(ctx({ busy }), {
      service: checkup,
      practitionerId: "idrissi",
      date: "2026-12-21",
    });
    expect(slots[0]?.time).toBe("10:00");
    expect(
      slotsForDay(ctx(), { service: emergency, practitionerId: "any", date: "2026-12-21" }),
    ).toEqual([]);
  });

  it("labels every day of the month for the calendar", () => {
    const days = monthAvailability(ctx(), {
      service: checkup,
      practitionerId: "any",
      month: "2026-12",
    });
    const status = Object.fromEntries(days.map((d) => [d.date, d.status]));
    expect(status["2026-12-18"]).toBe("past");
    expect(status["2026-12-19"]).toBe("free");
    expect(status["2026-12-20"]).toBe("closed");
    const fullDay = ctx({
      busy: [
        {
          practitionerId: "idrissi",
          startsAt: zonedToUtc("2026-12-19", "09:00").toISOString(),
          endsAt: zonedToUtc("2026-12-19", "13:00").toISOString(),
        },
      ],
    });
    const dec19 = monthAvailability(fullDay, {
      service: checkup,
      practitionerId: "any",
      month: "2026-12",
    }).find((d) => d.date === "2026-12-19");
    expect(dec19?.status).toBe("full");
    const feb = monthAvailability(ctx(), {
      service: checkup,
      practitionerId: "any",
      month: "2027-02",
    });
    expect(feb.find((d) => d.date === "2027-02-20")?.status).toBe("outOfWindow");
  });

  it("finds the next free days from tomorrow", () => {
    const days = nextFreeDays(ctx(), { service: checkup, practitionerId: "any" }, 3);
    expect(days.map((d) => d.date)).toEqual(["2026-12-19", "2026-12-21", "2026-12-22"]);
  });
});
