"use client";

import { useSyncExternalStore } from "react";
import clsx from "clsx";
import { toClinicDate, weekdayOf } from "@/lib/utils/dates";
import styles from "./HoursTable.module.scss";

export interface HoursRow {
  /** Weekdays covered by this row (0 = Sunday). */
  days: number[];
  label: string;
  value: string;
}

export type HoursTableVariant = "compact" | "table";

export interface HoursTableProps {
  rows: HoursRow[];
  /** Tag on today's row, e.g. "Today". */
  todayLabel: string;
  /** compact: small rows (cards). table: ruled rows, today in clay (clinic, emergencies). */
  variant?: HoursTableVariant;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
}

const MINUTE = 60_000;
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, MINUTE);
  return () => window.clearInterval(id);
}
const clinicWeekday = () => weekdayOf(toClinicDate(new Date()));
const serverWeekday = () => -1;

/**
 * Weekly opening hours. Today's row is marked in the browser, in Africa/Casablanca
 * time, because the page itself is static.
 */
export function HoursTable({
  rows,
  todayLabel,
  variant = "compact",
  label,
  className,
}: HoursTableProps) {
  const today = useSyncExternalStore(subscribe, clinicWeekday, serverWeekday);
  return (
    <dl
      className={clsx(
        styles.hoursTable,
        variant === "table" && styles.hoursTableIsTable,
        className,
      )}
      aria-label={label}
    >
      {rows.map((row) => {
        const isToday = row.days.includes(today);
        return (
          <div
            key={row.label}
            className={isToday ? styles.hoursTableRowIsToday : styles.hoursTableRow}
          >
            <dt className={styles.hoursTableDays}>
              {row.label}
              {isToday ? <span className={styles.hoursTableTag}>{todayLabel}</span> : null}
            </dt>
            <dd className={styles.hoursTableValue} dir="auto">
              {row.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
