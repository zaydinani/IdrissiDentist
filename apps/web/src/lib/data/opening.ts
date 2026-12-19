import type { WeeklyHours } from "./schemas";
import type { OpenState } from "./repository";
import { addDays, minutesOf, toClinicDate, toClinicTime, weekdayOf } from "@/lib/utils/dates";

export interface OpeningContext {
  hours: WeeklyHours;
  /** Clinic dates the clinic is closed (holidays), "YYYY-MM-DD". */
  closedDates: readonly string[];
  now: Date;
}

/**
 * Open / closed right now, in clinic time. Pure, so the server (repository) and the
 * browser (live emergency bar on static pages) give the same answer.
 */
export function openStateAt({ hours, closedDates, now }: OpeningContext): OpenState {
  const closed = new Set(closedDates);
  const rangesFor = (date: string) =>
    closed.has(date) ? [] : (hours[String(weekdayOf(date)) as keyof WeeklyHours] ?? []);
  const today = toClinicDate(now);
  const minutesNow = minutesOf(toClinicTime(now));
  const todayRanges = rangesFor(today);

  const current = todayRanges.find(
    (r) => minutesNow >= minutesOf(r.start) && minutesNow < minutesOf(r.end),
  );
  if (current) return { isOpenNow: true, closesAt: current.end, todayRanges };

  const laterToday = todayRanges.find((r) => minutesOf(r.start) > minutesNow);
  if (laterToday)
    return { isOpenNow: false, opensAt: { date: today, time: laterToday.start }, todayRanges };

  for (let i = 1; i <= 14; i++) {
    const date = addDays(today, i);
    const first = rangesFor(date)[0];
    if (first) return { isOpenNow: false, opensAt: { date, time: first.start }, todayRanges };
  }
  return { isOpenNow: false, todayRanges };
}

export interface HoursGroup {
  /** Weekdays (0 = Sunday) sharing the same ranges, in display order Mon → Sun. */
  days: number[];
  ranges: { start: string; end: string }[];
}

/** Mon–Fri 09:00–13:00, 15:00–19:00 · Sat 09:00–13:00 · Sun closed. */
export function groupWeeklyHours(hours: WeeklyHours): HoursGroup[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const groups: HoursGroup[] = [];
  const key = (d: number) => JSON.stringify(hours[String(d) as keyof WeeklyHours] ?? []);
  for (const day of order) {
    const last = groups.at(-1);
    const lastDay = last?.days.at(-1);
    if (last && lastDay !== undefined && key(lastDay) === key(day)) last.days.push(day);
    else groups.push({ days: [day], ranges: hours[String(day) as keyof WeeklyHours] ?? [] });
  }
  return groups;
}

/** Only whole-clinic, whole-day closures close the clinic; a dentist's day off does not. */
export function clinicClosures<
  T extends { date: string; reason: string; practitionerId?: string; range?: unknown },
>(closures: readonly T[]): { date: string; reason: string }[] {
  return closures
    .filter((c) => !c.practitionerId && !c.range)
    .map(({ date, reason }) => ({ date, reason }));
}
