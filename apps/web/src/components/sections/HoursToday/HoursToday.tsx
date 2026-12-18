"use client";

import { useSyncExternalStore } from "react";
import { toClinicDate, weekdayOf } from "@/lib/utils/dates";
import styles from "./HoursToday.module.scss";

export interface HoursRow {
  days: number[];
  label: string;
  value: string;
}

export interface HoursTodayProps {
  rows: HoursRow[];
  todayLabel: string;
}

const MINUTE = 60_000;
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, MINUTE);
  return () => window.clearInterval(id);
}
const clinicWeekday = () => weekdayOf(toClinicDate(new Date()));
const serverWeekday = () => -1;

/** Weekly hours; today's row is marked in the browser, since the page itself is static. */
export function HoursToday({ rows, todayLabel }: HoursTodayProps) {
  const today = useSyncExternalStore(subscribe, clinicWeekday, serverWeekday);
  return (
    <dl className={styles.hoursToday}>
      {rows.map((row) => {
        const isToday = row.days.includes(today);
        return (
          <div
            key={row.label}
            className={isToday ? styles.hoursTodayRowIsToday : styles.hoursTodayRow}
          >
            <dt className={styles.hoursTodayDays}>
              {row.label}
              {isToday ? <span className={styles.hoursTodayTag}>{todayLabel}</span> : null}
            </dt>
            <dd className={styles.hoursTodayValue} dir="auto">
              {row.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
