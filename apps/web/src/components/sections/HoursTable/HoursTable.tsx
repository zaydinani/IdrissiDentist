"use client";

import clsx from "clsx";
import type { WeeklyHours } from "@/lib/data/schemas";
import { useMinuteClock } from "@/lib/motion/minute-clock";
import { toClinicDate, weekdayOf } from "@/lib/utils/dates";
import { OpeningStatus } from "@/components/layout/OpeningStatus/OpeningStatus";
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
  /** Show the live status, with its countdown, under the hours of the current day. */
  live?: { hours: WeeklyHours; closures: readonly { date: string; reason: string }[] };
  className?: string;
}

/**
 * Weekly opening hours. Today's row is marked in the browser, in Africa/Casablanca
 * time, because the page itself is static.
 */
export function HoursTable({
  rows,
  todayLabel,
  variant = "compact",
  label,
  live,
  className,
}: HoursTableProps) {
  const now = useMinuteClock();
  const today = now ? weekdayOf(toClinicDate(now)) : -1;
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
              {isToday && live ? (
                <OpeningStatus
                  hours={live.hours}
                  closures={live.closures}
                  variant="inline"
                  className={styles.hoursTableLive}
                />
              ) : null}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
