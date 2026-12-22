import { describe, expect, it } from "vitest";
import { buildIcs, escapeIcsText } from "@template-dental/shared/ics";

describe("buildIcs", () => {
  const ics = buildIcs({
    uid: "IDR-2612-0418@template-dental",
    startsAt: "2026-12-21T10:30:00.000Z",
    endsAt: "2026-12-21T11:00:00.000Z",
    title: "Check-up, Dr. Idrissi",
    location: "48, Boulevard Pasteur; first floor",
    stamp: new Date("2026-12-18T09:00:00Z"),
  });

  it("writes one event in UTC with CRLF line endings", () => {
    expect(ics).toContain("DTSTART:20261221T103000Z\r\n");
    expect(ics).toContain("DTEND:20261221T110000Z\r\n");
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  it("escapes text values", () => {
    expect(ics).toContain("SUMMARY:Check-up\\, Dr. Idrissi");
    expect(ics).toContain("LOCATION:48\\, Boulevard Pasteur\\; first floor");
    expect(escapeIcsText("a\nb")).toBe("a\\nb");
  });

  it("folds long lines at 75 octets", () => {
    const long = buildIcs({
      uid: "x",
      startsAt: "2026-12-21T10:30:00.000Z",
      endsAt: "2026-12-21T11:00:00.000Z",
      title: "ع".repeat(60),
    });
    for (const line of long.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });
});
