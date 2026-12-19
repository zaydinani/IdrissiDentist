import type { WeeklyHours } from "@/lib/data/schemas";
import {
  addDays,
  formatClinicDate,
  minutesOf,
  toClinicDate,
  toClinicTime,
  weekdayOf,
  zonedToUtc,
} from "./dates";

/**
 * Live opening status, worked out from the real time and the real schedule, always in the
 * clinic's zone (Africa/Casablanca through Intl, so Ramadan's offset change is handled by the
 * tz data, never by a fixed UTC+1). Pure: the same answer in the browser, on the server and in
 * tests, whatever zone the visitor's computer is set to.
 */

export interface OpeningSchedule {
  hours: WeeklyHours;
  /** Whole-day clinic closures (holidays, closures from the dashboard), with a reason. */
  closures: readonly { date: string; reason: string }[];
}

export type OpeningKind =
  | "open" // more than 2 hours left
  | "closingIn" // 2 hours or less
  | "closingSoon" // 30 minutes or less
  | "lunch" // between two opening ranges today
  | "beforeOpening" // today, before the first range
  | "closed" // evening or a closed day
  | "holiday"; // today is a closure

export interface OpeningStatus {
  kind: OpeningKind;
  /** Dot colour: sage while open, clay (pulsing) when closing soon, grey otherwise. */
  tone: "open" | "soon" | "closed";
  /** When this state ends (closing, reopening). Null only if no opening is found in 14 days. */
  nextChange: Date | null;
  /** Whole minutes until nextChange, rounded up, never 0. */
  minutesLeft: number | null;
  /** Clinic-time clock of nextChange, "09:00". */
  time: string | null;
  /** For closed and holiday: which day it reopens. */
  reopens: { relation: "today" | "tomorrow" | "later"; dayName: string } | null;
  /** For holiday: the closure's reason ("New Year's Day"). */
  reason: string | null;
}

const MINUTE = 60_000;
const SOON = 30;
const COUNTDOWN_HOURS = 120;

/** Countdown wording rule: under 1 h minutes; 1–3 h hours and minutes rounded to 5; above, none. */
export function roundedLeft(minutes: number): { hours: number; minutes: number } | null {
  if (minutes < 60) return { hours: 0, minutes };
  if (minutes > 180) return null;
  const rounded = Math.round(minutes / 5) * 5;
  return { hours: Math.floor(rounded / 60), minutes: rounded % 60 };
}

export function getOpeningStatus(
  now: Date,
  schedule: OpeningSchedule,
  locale: string,
): OpeningStatus {
  const closed = new Map(schedule.closures.map((c) => [c.date, c.reason]));
  const rangesFor = (date: string) =>
    closed.has(date) ? [] : (schedule.hours[String(weekdayOf(date)) as keyof WeeklyHours] ?? []);

  const today = toClinicDate(now);
  const nowMin = minutesOf(toClinicTime(now));
  const ranges = rangesFor(today);
  const left = (date: string, time: string) =>
    Math.max(1, Math.ceil((zonedToUtc(date, time).getTime() - now.getTime()) / MINUTE));
  const base = { reopens: null, reason: null };

  const current = ranges.find((r) => nowMin >= minutesOf(r.start) && nowMin < minutesOf(r.end));
  if (current) {
    const minutesLeft = left(today, current.end);
    const rounded = roundedLeft(minutesLeft);
    const withinTwoHours =
      rounded !== null && rounded.hours * 60 + rounded.minutes <= COUNTDOWN_HOURS;
    const kind: OpeningKind =
      minutesLeft <= SOON ? "closingSoon" : withinTwoHours ? "closingIn" : "open";
    return {
      ...base,
      kind,
      tone: kind === "closingSoon" ? "soon" : "open",
      nextChange: zonedToUtc(today, current.end),
      minutesLeft,
      time: current.end,
    };
  }

  const later = ranges.find((r) => minutesOf(r.start) > nowMin);
  if (later) {
    const hadEarlier = ranges.some((r) => minutesOf(r.end) <= nowMin);
    return {
      ...base,
      kind: hadEarlier ? "lunch" : "beforeOpening",
      tone: "closed",
      nextChange: zonedToUtc(today, later.start),
      minutesLeft: left(today, later.start),
      time: later.start,
    };
  }

  const reason = closed.get(today) ?? null;
  for (let i = 1; i <= 14; i++) {
    const date = addDays(today, i);
    const first = rangesFor(date)[0];
    if (!first) continue;
    return {
      kind: reason ? "holiday" : "closed",
      tone: "closed",
      nextChange: zonedToUtc(date, first.start),
      minutesLeft: left(date, first.start),
      time: first.start,
      reason,
      reopens: {
        relation: i === 1 ? "tomorrow" : "later",
        dayName: formatClinicDate(date, locale, { weekday: "long" }),
      },
    };
  }
  return {
    kind: reason ? "holiday" : "closed",
    tone: "closed",
    nextChange: null,
    minutesLeft: null,
    time: null,
    reason,
    reopens: null,
  };
}

/** The translator shape both next-intl's useTranslations and createTranslator give. */
export type OpeningTranslator = (key: string, values?: Record<string, string | number>) => string;

/** "9:00" rather than "09:00", as people say it. */
export const spokenTime = (time: string) => time.replace(/^0(\d)/, "$1");

function leftText(t: OpeningTranslator, minutes: number): string | null {
  const r = roundedLeft(minutes);
  if (!r) return null;
  if (r.hours === 0) return t("minutes", { n: r.minutes });
  if (r.minutes === 0) return t("hours", { n: r.hours });
  return t("hoursMinutes", {
    hours: t("hours", { n: r.hours }),
    minutes: t("minutes", { n: r.minutes }),
  });
}

/** Plain words for a status, from the "opening" message namespace. */
export function describeOpeningStatus(status: OpeningStatus, t: OpeningTranslator): string {
  const time = status.time ? spokenTime(status.time) : "";
  const left = status.minutesLeft !== null ? leftText(t, status.minutesLeft) : null;
  const when = () =>
    status.reopens?.relation === "tomorrow"
      ? t("whenTomorrow", { time })
      : t("whenDay", { day: status.reopens?.dayName ?? "", time });

  switch (status.kind) {
    case "open":
      return t("openUntil", { time });
    case "closingIn":
      return t("closesIn", { left: left ?? "" });
    case "closingSoon":
      return t("closingSoon", { left: left ?? "" });
    case "lunch":
      return left ? t("backAtIn", { time, left }) : t("backAt", { time });
    case "beforeOpening":
      return left ? t("opensTodayIn", { time, left }) : t("opensToday", { time });
    case "holiday":
      return status.reopens
        ? t("holiday", { reason: status.reason ?? "", when: when() })
        : t("holidayOnly", { reason: status.reason ?? "" });
    case "closed":
      return status.reopens ? t("closed", { when: when() }) : t("closedOnly");
  }
}

/**
 * The static line shown before the live status mounts: "Mon–Fri 9:00–19:00 · Sat 9:00–13:00".
 * Same height as the live text, so nothing jumps when it is replaced.
 */
export function weeklySummary(hours: WeeklyHours, locale: string): string {
  const dayName = (d: number) =>
    formatClinicDate(addDays("2027-01-03", d), locale, { weekday: "short" });
  const order = [1, 2, 3, 4, 5, 6, 0];
  const span = (d: number) => {
    const r = hours[String(d) as keyof WeeklyHours] ?? [];
    const first = r[0];
    const last = r.at(-1);
    return first && last ? `${spokenTime(first.start)}–${spokenTime(last.end)}` : "";
  };
  const groups: { days: number[]; span: string }[] = [];
  for (const d of order) {
    const s = span(d);
    const prev = groups.at(-1);
    if (prev && prev.span === s) prev.days.push(d);
    else groups.push({ days: [d], span: s });
  }
  return groups
    .filter((g) => g.span)
    .map((g) => {
      const first = g.days[0] ?? 0;
      const last = g.days.at(-1) ?? first;
      const days = first === last ? dayName(first) : `${dayName(first)}–${dayName(last)}`;
      return `${days} ${g.span}`;
    })
    .join(" · ");
}
