import { describe, expect, it } from "vitest";
import {
  addDays,
  daysInMonth,
  toClinicDate,
  toClinicTime,
  weekdayOf,
  zoneOffsetMinutes,
  zonedToUtc,
} from "@/lib/utils/dates";

describe("clinic time zone helpers", () => {
  it("converts wall time to UTC using the zone offset (Paris, UTC+1 in winter)", () => {
    const instant = zonedToUtc("2027-01-12", "09:00", "Europe/Paris");
    expect(instant.toISOString()).toBe("2027-01-12T08:00:00.000Z");
    expect(toClinicTime(instant, "Europe/Paris")).toBe("09:00");
    // Summer time: UTC+2.
    expect(zonedToUtc("2027-07-12", "09:00", "Europe/Paris").toISOString()).toBe(
      "2027-07-12T07:00:00.000Z",
    );
  });

  it("matches the runtime tz data for the clinic zone, never a constant", () => {
    // Morocco has changed its offset rules several times; the code must follow tz data.
    for (let d = 0; d < 365; d += 7) {
      const instant = new Date(Date.UTC(2027, 0, 1 + d, 12));
      const local = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Casablanca",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(instant);
      const expected = (Number(local.slice(0, 2)) - 12) * 60;
      expect(zoneOffsetMinutes(instant)).toBe(expected);
    }
  });

  it("round-trips across a clock change (Paris, last Sunday of March)", () => {
    for (const date of ["2027-03-27", "2027-03-28", "2027-03-29", "2027-10-31"]) {
      const instant = zonedToUtc(date, "10:30", "Europe/Paris");
      expect(toClinicDate(instant, "Europe/Paris")).toBe(date);
      expect(toClinicTime(instant, "Europe/Paris")).toBe("10:30");
    }
  });

  it("round-trips every day of a year, including clock-change days", () => {
    for (let d = 0; d < 365; d++) {
      const date = addDays("2027-01-01", d);
      const instant = zonedToUtc(date, "10:30");
      expect(toClinicDate(instant)).toBe(date);
      expect(toClinicTime(instant)).toBe("10:30");
    }
  });

  it("does calendar arithmetic without time zones", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
    expect(weekdayOf("2026-12-18")).toBe(5); // Friday
    expect(daysInMonth("2028-02")).toHaveLength(29);
  });
});
