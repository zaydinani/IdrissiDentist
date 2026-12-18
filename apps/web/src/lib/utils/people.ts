import { intlLocale } from "@/lib/i18n/routing";
import type { Locale } from "@/brand.config";

/** "Dr. Salma Idrissi" → "Dr. Idrissi"; names without a title stay as they are. */
export function shortName(name: string): string {
  const match = /^(Dr\.?)\s+\S+\s+(.+)$/.exec(name);
  return match ? `${match[1]} ${match[2]}` : name;
}

/**
 * Work days in the page language: consecutive days become a range ("Mon – Sat"),
 * others are listed ("Tue & Thu"). Weekdays: 0 = Sunday … 6 = Saturday.
 */
export function formatWorkDays(
  days: readonly number[],
  locale: Locale,
  joiner = " & ",
  width: "short" | "long" = "short",
): string {
  const fmt = new Intl.DateTimeFormat(intlLocale[locale], { weekday: width, timeZone: "UTC" });
  // 1 Jan 2023 was a Sunday, so 1 + n is weekday n.
  const name = (d: number) => fmt.format(new Date(Date.UTC(2023, 0, 1 + d, 12)));
  // Monday-first order, so a Mon–Sat week reads as one range.
  const order = [1, 2, 3, 4, 5, 6, 0];
  const sorted = order.filter((d) => days.includes(d));
  const consecutive = sorted.every(
    (d, i) => i === 0 || order.indexOf(d) === order.indexOf(sorted[i - 1]!) + 1,
  );
  const first = sorted[0];
  const last = sorted.at(-1);
  if (first === undefined || last === undefined) return "";
  if (sorted.length > 2 && consecutive) return `${name(first)} – ${name(last)}`;
  return sorted.map(name).join(joiner);
}

/** A run of consecutive weekdays as "Mon–Fri" (or "Sat" alone), for opening hours. */
export function formatDayRange(days: readonly number[], locale: Locale): string {
  const fmt = new Intl.DateTimeFormat(intlLocale[locale], { weekday: "short", timeZone: "UTC" });
  const name = (d: number) => fmt.format(new Date(Date.UTC(2023, 0, 1 + d, 12)));
  const first = days[0];
  const last = days.at(-1);
  if (first === undefined || last === undefined) return "";
  return first === last ? name(first) : `${name(first)}–${name(last)}`;
}
