import { describe, expect, it } from "vitest";
import { groupWeeklyHours, openStateAt } from "@/lib/data/opening";
import { seedHours } from "@/lib/data/demo/seed";
import { zonedToUtc } from "@/lib/utils/dates";

const at = (date: string, time: string, closedDates: string[] = []) =>
  openStateAt({ hours: seedHours, closedDates, now: zonedToUtc(date, time) });

describe("open state", () => {
  it("is open inside a range and says when it closes", () => {
    expect(at("2026-12-18", "10:00")).toMatchObject({ isOpenNow: true, closesAt: "13:00" });
    expect(at("2026-12-18", "18:59")).toMatchObject({ isOpenNow: true, closesAt: "19:00" });
  });

  it("is closed over lunch and reopens the same day", () => {
    expect(at("2026-12-18", "13:00")).toMatchObject({
      isOpenNow: false,
      opensAt: { date: "2026-12-18", time: "15:00" },
    });
  });

  it("skips Sunday and holidays to the next opening", () => {
    expect(at("2026-12-19", "14:00").opensAt).toEqual({ date: "2026-12-21", time: "09:00" });
    expect(at("2026-12-19", "14:00", ["2026-12-21"]).opensAt).toEqual({
      date: "2026-12-22",
      time: "09:00",
    });
    expect(at("2026-12-21", "10:00", ["2026-12-21"]).isOpenNow).toBe(false);
  });
});

describe("grouped hours", () => {
  it("merges days that share the same hours, Monday first", () => {
    const groups = groupWeeklyHours(seedHours);
    expect(groups.map((g) => g.days)).toEqual([[1, 2, 3, 4, 5], [6], [0]]);
    expect(groups[2]?.ranges).toEqual([]);
  });
});
