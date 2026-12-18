"use client";

import { useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { WeeklyHours } from "@/lib/data/schemas";
import { openStateAt } from "@/lib/data/opening";
import { intlLocale } from "@/lib/i18n/routing";
import { addDays, toClinicDate } from "@/lib/utils/dates";

export interface OpenNowProps {
  hours: WeeklyHours;
  closedDates?: readonly string[];
}

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, MINUTE);
  return () => window.clearInterval(id);
}
const currentMinute = () => Math.floor(Date.now() / MINUTE);
// Pages are static: the server can't know "now", so it renders nothing and the browser fills it in.
const serverMinute = () => null;

/** " · open today until 19:00" / " · closed now, opens tomorrow at 09:00". */
export function OpenNow({ hours, closedDates = [] }: OpenNowProps) {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);
  const t = useTranslations("emergency");
  const locale = useLocale();
  if (minute === null) return null;

  const now = new Date(minute * MINUTE);
  const state = openStateAt({ hours, closedDates, now });
  let text: string | null = null;
  if (state.isOpenNow && state.closesAt) text = t("openUntil", { time: state.closesAt });
  else if (state.opensAt) {
    const today = toClinicDate(now);
    const { date, time } = state.opensAt;
    if (date === today) text = t("opensToday", { time });
    else if (date === addDays(today, 1)) text = t("opensTomorrow", { time });
    else {
      const day = new Intl.DateTimeFormat(intlLocale[locale as keyof typeof intlLocale], {
        weekday: "long",
        timeZone: "UTC",
      }).format(new Date(`${date}T12:00:00Z`));
      text = t("opensOn", { day, time });
    }
  }
  return text ? <> · {text}</> : null;
}
