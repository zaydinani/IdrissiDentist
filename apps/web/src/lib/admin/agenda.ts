import { addDays, minutesOf, weekdayOf } from "@/lib/utils/dates";

export interface TimeRange {
  start: string;
  end: string;
}

export type WeeklyHours = Record<"0" | "1" | "2" | "3" | "4" | "5" | "6", TimeRange[]>;

export interface AgendaClosure {
  id: string;
  kind: string;
  date: string;
  reason: string;
  range?: TimeRange;
  practitionerId?: string;
}

export interface Segment {
  from: number;
  to: number;
  kind: "lunch" | "closed" | "blocked";
  reason?: string;
}

/** Monday of the week that holds `date` (the clinic week runs Monday to Saturday). */
export function weekStart(date: string): string {
  const wd = weekdayOf(date);
  return addDays(date, wd === 0 ? -6 : 1 - wd);
}

export function rangeDays(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

const hoursOf = (hours: WeeklyHours, date: string) => hours[String(weekdayOf(date)) as "1"] ?? [];

/** First opening and last closing time over the shown days, whole hours (fallback 9–19). */
export function gridBounds(hours: WeeklyHours, days: string[]): { start: number; end: number } {
  let start = Infinity;
  let end = -Infinity;
  for (const d of days) {
    for (const r of hoursOf(hours, d)) {
      start = Math.min(start, minutesOf(r.start));
      end = Math.max(end, minutesOf(r.end));
    }
  }
  if (!Number.isFinite(start)) return { start: 9 * 60, end: 19 * 60 };
  return { start: Math.floor(start / 60) * 60, end: Math.ceil(end / 60) * 60 };
}

/**
 * Hatched parts of one lane: lunch between opening ranges, closed before/after hours, whole
 * closed days, and closures or blocked time from the Schedule (clinic-wide or this dentist).
 */
export function closedSegments(
  hours: WeeklyHours,
  closures: AgendaClosure[],
  date: string,
  practitionerId: string | null,
  bounds: { start: number; end: number },
): Segment[] {
  const own = closures.filter(
    (c) =>
      c.date === date &&
      (!c.practitionerId || !practitionerId || c.practitionerId === practitionerId),
  );
  const whole = own.find((c) => !c.range);
  if (whole) return [{ from: bounds.start, to: bounds.end, kind: "closed", reason: whole.reason }];
  const ranges = hoursOf(hours, date)
    .map((r) => ({ from: minutesOf(r.start), to: minutesOf(r.end) }))
    .sort((a, b) => a.from - b.from);
  if (ranges.length === 0) return [{ from: bounds.start, to: bounds.end, kind: "closed" }];
  const out: Segment[] = [];
  let cursor = bounds.start;
  ranges.forEach((r, i) => {
    if (r.from > cursor) out.push({ from: cursor, to: r.from, kind: i === 0 ? "closed" : "lunch" });
    cursor = Math.max(cursor, r.to);
  });
  if (cursor < bounds.end) out.push({ from: cursor, to: bounds.end, kind: "closed" });
  for (const c of own) {
    if (!c.range) continue;
    out.push({
      from: minutesOf(c.range.start),
      to: minutesOf(c.range.end),
      kind: "blocked",
      reason: c.reason,
    });
  }
  return out;
}

/** Closures for one dentist only (leave, a conference, blocked time in their column). */
export function personalSegments(
  closures: AgendaClosure[],
  date: string,
  practitionerId: string,
  bounds: { start: number; end: number },
): Segment[] {
  return closures
    .filter((c) => c.date === date && c.practitionerId === practitionerId)
    .map((c) =>
      c.range
        ? {
            from: minutesOf(c.range.start),
            to: minutesOf(c.range.end),
            kind: "blocked" as const,
            reason: c.reason,
          }
        : { from: bounds.start, to: bounds.end, kind: "closed" as const, reason: c.reason },
    );
}

/** True when [from, to) sits inside opening hours and outside every hatched segment. */
export function isOpenAt(
  segments: Segment[],
  bounds: { start: number; end: number },
  from: number,
  to: number,
) {
  if (from < bounds.start || to > bounds.end) return false;
  return !segments.some((s) => from < s.to && to > s.from);
}

/** Snap minutes down to a step (15 for clicks and drags). */
export function snap(minutes: number, step = 15) {
  return Math.floor(minutes / step) * step;
}
