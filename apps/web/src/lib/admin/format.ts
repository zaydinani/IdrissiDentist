import { formatClinicDate, formatInClinic, toClinicDate, toClinicTime } from "@/lib/utils/dates";
import { intlLocale } from "@/lib/i18n/routing";
import type { Locale } from "@/brand.config";

/** Dashboard date and time wording, always in the clinic's time zone. */
export const clinicTime = (iso: string) => toClinicTime(new Date(iso));
export const clinicDay = (iso: string) => toClinicDate(new Date(iso));

export function dayLabel(
  date: string,
  locale: Locale,
  style: "long" | "short" | "weekday" | "dow" | "full" | "date" = "long",
) {
  const options: Record<typeof style, Intl.DateTimeFormatOptions> = {
    long: { weekday: "long", day: "numeric", month: "long" },
    short: { weekday: "short", day: "numeric", month: "short" },
    weekday: { weekday: "short", day: "numeric" },
    dow: { weekday: "short" },
    full: { day: "numeric", month: "long", year: "numeric" },
    date: { day: "numeric", month: "short" },
  };
  return formatClinicDate(date, intlLocale[locale], options[style]);
}

export function dateTimeLabel(iso: string, locale: Locale) {
  return formatInClinic(iso, intlLocale[locale], {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

export function minutesBetween(startIso: string, endIso: string) {
  return Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60_000);
}

/** Moroccan local numbers ("0661…") become +212 for wa.me and tel: links. */
export function toE164(phone: string) {
  return /^0[5-7]\d{8}$/.test(phone) ? `+212${phone.slice(1)}` : phone;
}
