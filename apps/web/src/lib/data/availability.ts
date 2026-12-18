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
  weekdayOf,
  zonedToUtc,
} from "@/lib/utils/dates";

export const SLOT_STEP_MINUTES = 30;
/** Morning/afternoon split for grouping slot pills. */
const AFTERNOON_FROM = minutesOf("14:00");

export interface BusyInterval {
  practitionerId: string;
  startsAt: string; // UTC ISO
  endsAt: string;
}

export interface AvailabilityContext {
  hours: WeeklyHours;
  closures: Closure[];
  practitioners: Practitioner[];
  busy: BusyInterval[];
  now: Date;
  windowWeeks: number;
}

export interface SlotQuery {
  service: Service;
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
  service: Service,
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
