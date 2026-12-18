import type { Locale } from "@/brand.config";
import type { NextTime } from "@/components/sections/NextTimesBand/NextTimesBand";
import type { HoursRow } from "@/components/sections/HoursTable/HoursTable";
import { intlLocale } from "@/lib/i18n/routing";
import { formatClinicDate } from "@/lib/utils/dates";
import { formatDayRange } from "@/lib/utils/people";
import { groupWeeklyHours } from "./opening";
import type { Repository } from "./repository";
import type { ServiceId, WeeklyHours } from "./schemas";

/** /book state lives in the URL so back and refresh work (one shape everywhere). */
export interface BookQuery {
  treatment?: ServiceId;
  /** Practitioner id, or "any" for first available. */
  dentist?: string;
  date?: string;
  time?: string;
  step?: number;
}

export function bookHref(query: BookQuery = {}): string {
  const params = new URLSearchParams();
  if (query.step) params.set("step", String(query.step));
  if (query.treatment) params.set("treatment", query.treatment);
  if (query.dentist) params.set("dentist", query.dentist);
  if (query.date) params.set("date", query.date);
  if (query.time) params.set("time", query.time);
  const qs = params.toString();
  return qs ? `/book?${qs}` : "/book";
}

/** Weekly hours grouped into rows ("Mon–Fri 09:00–13:00 · 15:00–19:00"). */
export function buildHoursRows(hours: WeeklyHours, locale: Locale, closedText: string): HoursRow[] {
  return groupWeeklyHours(hours).map((g) => ({
    days: g.days,
    label: formatDayRange(g.days, locale),
    value: g.ranges.length ? g.ranges.map((r) => `${r.start}–${r.end}`).join(" · ") : closedText,
  }));
}

/** One row per weekday, Monday first, with full day names (clinic page). */
export function buildDailyHoursRows(
  hours: WeeklyHours,
  locale: Locale,
  closedText: string,
): HoursRow[] {
  const fmt = new Intl.DateTimeFormat(intlLocale[locale], { weekday: "long", timeZone: "UTC" });
  // 1 Jan 2023 was a Sunday, so 1 + n is weekday n.
  return [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const ranges = hours[String(d) as keyof WeeklyHours] ?? [];
    return {
      days: [d],
      label: fmt.format(new Date(Date.UTC(2023, 0, 1 + d, 12))),
      value: ranges.length ? ranges.map((r) => `${r.start}–${r.end}`).join(" · ") : closedText,
    };
  });
}

/**
 * The next free days for a treatment, first time of each, as shortcuts into /book
 * (step 5: details, since treatment, dentist, day and time are already chosen).
 */
export async function getNextTimes(
  repo: Repository,
  input: {
    serviceId: ServiceId;
    practitionerId?: string;
    locale: Locale;
    count?: number;
    /** Accessible name builder, e.g. (when) => `Book ${when}`. */
    label: (when: string) => string;
  },
): Promise<NextTime[]> {
  const lang = intlLocale[input.locale];
  const days = await repo.getNextFreeDays({
    count: input.count ?? 3,
    serviceId: input.serviceId,
    ...(input.practitionerId ? { practitionerId: input.practitionerId } : {}),
  });
  return days.map((d) => {
    const when = `${formatClinicDate(d.date, lang, { weekday: "long", day: "numeric", month: "long" })}, ${d.firstSlot.time}`;
    return {
      key: d.date,
      day: formatClinicDate(d.date, lang, { weekday: "short", day: "numeric" }),
      time: d.firstSlot.time,
      label: input.label(when),
      href: bookHref({
        step: 5,
        treatment: input.serviceId,
        dentist: input.practitionerId ?? "any",
        date: d.date,
        time: d.firstSlot.time,
      }),
    };
  });
}
