/**
 * Pure availability rules, shared by demoRepo now and apps/api later.
 * Free time = opening hours − closures − days a practitioner doesn't work − booked time,
 * cut into slots of the treatment's length. Online booking starts tomorrow (no same-day
 * slots: emergencies call) and ends after the booking window.
 */
import type { Closure, DayAvailability, Practitioner, Service, Slot, WeeklyHours } from "./schemas";
import {
  addDays,
  clockOf,
  daysInMonth,
  minutesOf,
  toClinicDate,
  toClinicTime,
  weekdayOf,
  zonedToUtc,
} from "./dates";

export const SLOT_STEP_MINUTES = 30;
/** Morning/afternoon split for grouping slot pills. */
const AFTERNOON_FROM = minutesOf("14:00");

export interface BusyInterval {
  practitionerId: string;
  startsAt: string; // UTC ISO
  endsAt: string;
}

/** Only what the rules read, so the API can pass database rows directly. */
export type AvailabilityPractitioner = Pick<Practitioner, "id" | "bookable" | "workDays">;
export type AvailabilityService = Pick<
  Service,
  "bookableOnline" | "durationMinutes" | "practitionerIds"
>;

export interface AvailabilityContext {
  hours: WeeklyHours;
  closures: Closure[];
  practitioners: AvailabilityPractitioner[];
  busy: BusyInterval[];
  now: Date;
  windowWeeks: number;
}

export interface SlotQuery {
  service: AvailabilityService;
  /** A practitioner id, or "any" for the first available. */
  practitionerId: string;
  date: string; // YYYY-MM-DD, clinic zone
  /** Also list times nobody can take, flagged `taken`, so the calendar can cross them out. */
  includeTaken?: boolean;
}

/** First and last dates patients may book, as clinic dates. */
export function bookingWindow(now: Date, windowWeeks: number): { first: string; last: string } {
  const today = toClinicDate(now);
  return { first: addDays(today, 1), last: addDays(today, windowWeeks * 7) };
}

function candidatePractitioners(
  ctx: AvailabilityContext,
  service: AvailabilityService,
  practitionerId: string,
) {
  return ctx.practitioners.filter(
    (p) =>
      p.bookable &&
      service.practitionerIds.includes(p.id) &&
      (practitionerId === "any" || p.id === practitionerId),
  );
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** Slots for one day. Each slot lists the practitioners free for its whole length. */
export function slotsForDay(ctx: AvailabilityContext, query: SlotQuery): Slot[] {
  const { service, date } = query;
  if (!service.bookableOnline) return [];
  const { first, last } = bookingWindow(ctx.now, ctx.windowWeeks);
  if (date < first || date > last) return [];

  const weekday = weekdayOf(date);
  const ranges = ctx.hours[String(weekday) as keyof WeeklyHours] ?? [];
  if (ranges.length === 0) return [];

  const dayClosures = ctx.closures.filter((c) => c.date === date);
  if (dayClosures.some((c) => !c.range && !c.practitionerId)) return [];

  const people = candidatePractitioners(ctx, service, query.practitionerId).filter((p) => {
    if (!p.workDays.includes(weekday)) return false;
    return !dayClosures.some((c) => !c.range && c.practitionerId === p.id);
  });
  if (people.length === 0) return [];

  const slots: Slot[] = [];
  for (const range of ranges) {
    const open = minutesOf(range.start);
    const close = minutesOf(range.end);
    for (let start = open; start + service.durationMinutes <= close; start += SLOT_STEP_MINUTES) {
      const end = start + service.durationMinutes;
      const startsAt = zonedToUtc(date, clockOf(start));
      const endsAt = zonedToUtc(date, clockOf(end));
      const s = startsAt.getTime();
      const e = endsAt.getTime();

      const free = people.filter((p) => {
        const closed = dayClosures.some(
          (c) =>
            c.range &&
            (!c.practitionerId || c.practitionerId === p.id) &&
            overlaps(start, end, minutesOf(c.range.start), minutesOf(c.range.end)),
        );
        if (closed) return false;
        return !ctx.busy.some(
          (b) =>
            b.practitionerId === p.id &&
            overlaps(s, e, new Date(b.startsAt).getTime(), new Date(b.endsAt).getTime()),
        );
      });

      if (free.length > 0 || query.includeTaken) {
        slots.push({
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          time: clockOf(start),
          period: start < AFTERNOON_FROM ? "morning" : "afternoon",
          practitionerIds: free.map((p) => p.id),
          ...(free.length === 0 ? { taken: true } : {}),
        });
      }
    }
  }
  return slots;
}

/** Status of every day of a month, for the booking calendar. */
export function monthAvailability(
  ctx: AvailabilityContext,
  query: Omit<SlotQuery, "date"> & { month: string },
): DayAvailability[] {
  const { first, last } = bookingWindow(ctx.now, ctx.windowWeeks);
  return daysInMonth(query.month).map((date) => {
    if (date < first) return { date, status: "past", freeSlots: 0 };
    if (date > last) return { date, status: "outOfWindow", freeSlots: 0 };
    const weekday = weekdayOf(date);
    const open = (ctx.hours[String(weekday) as keyof WeeklyHours] ?? []).length > 0;
    const wholeDayClosed = ctx.closures.some(
      (c) => c.date === date && !c.range && !c.practitionerId,
    );
    const someoneWorks = candidatePractitioners(ctx, query.service, query.practitionerId).some(
      (p) => p.workDays.includes(weekday),
    );
    if (!open || wholeDayClosed || !someoneWorks) return { date, status: "closed", freeSlots: 0 };
    const freeSlots = slotsForDay(ctx, { ...query, date }).length;
    return { date, status: freeSlots > 0 ? "free" : "full", freeSlots };
  });
}

/** The next `count` days with at least one free slot, starting tomorrow. */
export function nextFreeDays(
  ctx: AvailabilityContext,
  query: Omit<SlotQuery, "date">,
  count: number,
): { date: string; freeSlots: number; firstSlot: Slot }[] {
  const { first, last } = bookingWindow(ctx.now, ctx.windowWeeks);
  const found: { date: string; freeSlots: number; firstSlot: Slot }[] = [];
  for (let date = first; date <= last && found.length < count; date = addDays(date, 1)) {
    const slots = slotsForDay(ctx, { ...query, date });
    const firstSlot = slots[0];
    if (firstSlot) found.push({ date, freeSlots: slots.length, firstSlot });
  }
  return found;
}

/** Picks who takes an "any" booking: the practitioner with the fewest bookings that day. */
export function assignPractitioner(
  slot: Slot,
  busy: BusyInterval[],
  date: string,
): string | undefined {
  const load = (id: string) =>
    busy.filter((b) => b.practitionerId === id && toClinicDate(new Date(b.startsAt)) === date)
      .length;
  return [...slot.practitionerIds].sort((a, b) => load(a) - load(b) || a.localeCompare(b))[0];
}

export type TimeProblem =
  "past" | "clinicClosed" | "outsideHours" | "closure" | "notWorking" | "notBookable" | "overlap";

/**
 * Checks a time the desk picks by hand (phone booking, move, drag in the agenda). Same rules
 * as online booking, except: any 5-minute start, same-day allowed, no booking window.
 * Returns the first problem found, or null when the time is free.
 */
export function staffTimeProblem(
  ctx: AvailabilityContext,
  query: { practitionerId: string; startsAt: Date; endsAt: Date },
): TimeProblem | null {
  const { practitionerId, startsAt, endsAt } = query;
  if (endsAt.getTime() <= ctx.now.getTime()) return "past";
  const date = toClinicDate(startsAt);
  if (toClinicDate(new Date(endsAt.getTime() - 1)) !== date) return "outsideHours";
  const weekday = weekdayOf(date);
  const ranges = ctx.hours[String(weekday) as keyof WeeklyHours] ?? [];
  if (ranges.length === 0) return "clinicClosed";
  const start = minutesOf(toClinicTime(startsAt));
  const end = start + Math.round((endsAt.getTime() - startsAt.getTime()) / 60_000);
  if (!ranges.some((r) => start >= minutesOf(r.start) && end <= minutesOf(r.end)))
    return "outsideHours";
  const person = ctx.practitioners.find((p) => p.id === practitionerId);
  if (!person || !person.bookable) return "notBookable";
  if (!person.workDays.includes(weekday)) return "notWorking";
  const dayClosures = ctx.closures.filter((c) => c.date === date);
  const closed = dayClosures.some(
    (c) =>
      (!c.practitionerId || c.practitionerId === practitionerId) &&
      (!c.range || overlaps(start, end, minutesOf(c.range.start), minutesOf(c.range.end))),
  );
  if (closed) return "closure";
  const s = startsAt.getTime();
  const e = endsAt.getTime();
  const busy = ctx.busy.some(
    (b) =>
      b.practitionerId === practitionerId &&
      overlaps(s, e, new Date(b.startsAt).getTime(), new Date(b.endsAt).getTime()),
  );
  return busy ? "overlap" : null;
}

/** Free gaps of at least `minMinutes` in one practitioner's day (Today's "Free time" rows). */
export function freeGaps(
  ctx: AvailabilityContext,
  query: { practitionerId: string; date: string; minMinutes: number },
): { startsAt: string; endsAt: string; minutes: number }[] {
  const { practitionerId, date, minMinutes } = query;
  const weekday = weekdayOf(date);
  const person = ctx.practitioners.find((p) => p.id === practitionerId);
  if (!person || !person.workDays.includes(weekday)) return [];
  const ranges = ctx.hours[String(weekday) as keyof WeeklyHours] ?? [];
  const dayStart = zonedToUtc(date, "00:00").getTime();
  const blocked: [number, number][] = [];
  for (const c of ctx.closures) {
    if (c.date !== date || (c.practitionerId && c.practitionerId !== practitionerId)) continue;
    if (!c.range) return [];
    blocked.push([minutesOf(c.range.start), minutesOf(c.range.end)]);
  }
  for (const b of ctx.busy) {
    if (b.practitionerId !== practitionerId) continue;
    const s = (new Date(b.startsAt).getTime() - dayStart) / 60_000;
    const e = (new Date(b.endsAt).getTime() - dayStart) / 60_000;
    if (e > 0 && s < 24 * 60) blocked.push([s, e]);
  }
  const nowMin = toClinicDate(ctx.now) === date ? (ctx.now.getTime() - dayStart) / 60_000 : -1;
  const gaps: { startsAt: string; endsAt: string; minutes: number }[] = [];
  for (const r of ranges) {
    let cursor = Math.max(minutesOf(r.start), Math.ceil(nowMin / 5) * 5);
    const close = minutesOf(r.end);
    const inRange = blocked.filter(([s, e]) => e > cursor && s < close).sort((a, b) => a[0] - b[0]);
    for (const [s, e] of inRange) {
      if (s - cursor >= minMinutes) gaps.push(gap(date, cursor, s));
      cursor = Math.max(cursor, e);
    }
    if (close - cursor >= minMinutes) gaps.push(gap(date, cursor, close));
  }
  return gaps;
}

function gap(date: string, start: number, end: number) {
  return {
    startsAt: zonedToUtc(date, clockOf(start)).toISOString(),
    endsAt: zonedToUtc(date, clockOf(end)).toISOString(),
    minutes: end - start,
  };
}
