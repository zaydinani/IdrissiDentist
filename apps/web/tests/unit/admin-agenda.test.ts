import { describe, expect, it } from "vitest";
import {
  closedSegments,
  gridBounds,
  isOpenAt,
  snap,
  weekStart,
  type WeeklyHours,
} from "@/lib/admin/agenda";

const day = [
  { start: "09:00", end: "13:00" },
  { start: "15:00", end: "19:00" },
];
const hours: WeeklyHours = {
  "0": [],
  "1": day,
  "2": day,
  "3": day,
  "4": day,
  "5": day,
  "6": [{ start: "09:00", end: "13:00" }],
};

describe("agenda layout", () => {
  it("finds the Monday of a week, Sunday included", () => {
    expect(weekStart("2026-12-19")).toBe("2026-12-14"); // Saturday
    expect(weekStart("2026-12-14")).toBe("2026-12-14");
    expect(weekStart("2026-12-20")).toBe("2026-12-14"); // Sunday
  });

  it("spans the earliest opening to the latest closing", () => {
    expect(gridBounds(hours, ["2026-12-18", "2026-12-19"])).toEqual({ start: 540, end: 1140 });
    expect(gridBounds(hours, ["2026-12-20"])).toEqual({ start: 540, end: 1140 });
  });

  it("hatches lunch, Saturday afternoon and closures", () => {
    const b = { start: 540, end: 1140 };
    expect(closedSegments(hours, [], "2026-12-18", "a", b)).toEqual([
      { from: 780, to: 900, kind: "lunch" },
    ]);
    expect(closedSegments(hours, [], "2026-12-19", "a", b)).toEqual([
      { from: 780, to: 1140, kind: "closed" },
    ]);
    const closures = [
      {
        id: "1",
        kind: "holiday",
        date: "2026-12-16",
        reason: "Supplier",
        range: { start: "16:00", end: "17:00" },
      },
      { id: "2", kind: "leave", date: "2026-12-17", reason: "Conference", practitionerId: "b" },
    ];
    expect(closedSegments(hours, closures, "2026-12-16", "a", b)).toContainEqual({
      from: 960,
      to: 1020,
      kind: "blocked",
      reason: "Supplier",
    });
    expect(closedSegments(hours, closures, "2026-12-17", "b", b)).toEqual([
      { from: 540, to: 1140, kind: "closed", reason: "Conference" },
    ]);
    expect(closedSegments(hours, closures, "2026-12-17", "a", b)).toEqual([
      { from: 780, to: 900, kind: "lunch" },
    ]);
  });

  it("only allows bookings in open time, snapped to 15 minutes", () => {
    const b = { start: 540, end: 1140 };
    const segs = closedSegments(hours, [], "2026-12-18", "a", b);
    expect(isOpenAt(segs, b, 600, 630)).toBe(true);
    expect(isOpenAt(segs, b, 770, 800)).toBe(false);
    expect(snap(607)).toBe(600);
  });
});
