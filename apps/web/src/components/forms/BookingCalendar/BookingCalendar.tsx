"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ChevronLeft, ChevronRight, Phone } from "lucide-react";
import type { DayAvailability, DayStatus } from "@/lib/data/schemas";
import { addDays, daysInMonth, formatClinicDate, weekdayOf } from "@/lib/utils/dates";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import styles from "./BookingCalendar.module.scss";

export interface BookingCalendarLabels {
  previous: string;
  next: string;
  legend: { free: string; full: string; closed: string; today: string };
  todayNote: string;
  windowNote: string;
  loadError: string;
  retry: string;
}

export interface BookingCalendarProps {
  treatment: string;
  dentist: string;
  value: string | undefined;
  onChange: (date: string) => void;
  /** Clinic dates: today (never bookable) and the first/last bookable days. */
  window: { today: string; first: string; last: string };
  /** Intl locale for names, e.g. "en-GB". */
  intl: string;
  labels: BookingCalendarLabels;
  /** Id of the step title that names the grid. */
  labelledBy: string;
}

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; days: DayAvailability[] };

const monthOf = (date: string) => date.slice(0, 7);
const shiftMonth = (month: string, by: number) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};
/** Monday = 0 … Sunday = 6. */
const column = (date: string) => (weekdayOf(date) + 6) % 7;

/**
 * Month calendar for the booking flow. One roving tab stop; arrow keys move by day and
 * week, Home/End to the week's ends, Page Up/Down by month, all inside the window.
 */
export function BookingCalendar({
  treatment,
  dentist,
  value,
  onChange,
  window: win,
  intl,
  labels,
  labelledBy,
}: BookingCalendarProps) {
  const firstMonth = monthOf(win.today);
  const lastMonth = monthOf(win.last);
  const [month, setMonth] = useState(() => monthOf(value ?? win.first));
  const [focused, setFocused] = useState(() => value ?? win.first);
  // Results by query; a missing entry means it is loading.
  const [results, setResults] = useState<Record<string, DayAvailability[] | "error">>({});
  const moved = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const key = `${treatment}|${dentist}|${month}`;
  const result = results[key];
  const load: Load =
    result === undefined
      ? { state: "loading" }
      : result === "error"
        ? { state: "error" }
        : { state: "ready", days: result };

  useEffect(() => {
    if (result !== undefined) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ treatment, dentist, month });
    fetch(`/api/availability?${query}`, { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ days: DayAvailability[] }>) : Promise.reject()))
      .then(({ days }) => setResults((prev) => ({ ...prev, [key]: days })))
      .catch(() => {
        if (!controller.signal.aborted) setResults((prev) => ({ ...prev, [key]: "error" }));
      });
    return () => controller.abort();
  }, [key, result, treatment, dentist, month]);

  const retry = () =>
    setResults((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

  // Move real focus only after a keyboard move, never on load.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused, load.state]);

  const statusOf = (date: string): DayStatus | "today" => {
    if (date === win.today) return "today";
    if (load.state !== "ready") return "closed";
    return load.days.find((d) => d.date === date)?.status ?? "closed";
  };

  const moveTo = (date: string) => {
    const clamped = date < win.today ? win.today : date > win.last ? win.last : date;
    moved.current = true;
    setFocused(clamped);
    if (monthOf(clamped) !== month) setMonth(monthOf(clamped));
  };

  const onKeyDown = (e: React.KeyboardEvent, date: string) => {
    const rtl = document.documentElement.dir === "rtl";
    const back = rtl ? 1 : -1;
    const keys: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, back),
      ArrowRight: () => addDays(date, -back),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -column(date)),
      End: () => addDays(date, 6 - column(date)),
      PageUp: () => `${shiftMonth(monthOf(date), -1)}-01`,
      PageDown: () => `${shiftMonth(monthOf(date), 1)}-01`,
    };
    const next = keys[e.key];
    if (!next) return;
    e.preventDefault();
    moveTo(next());
  };

  const days = daysInMonth(month);
  const lead = days[0] ? column(days[0]) : 0;
  const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  // 2023-01-02 was a Monday.
  const weekdayNames = Array.from({ length: 7 }, (_, i) => ({
    short: formatClinicDate(addDays("2023-01-02", i), intl, { weekday: "short" }),
    long: formatClinicDate(addDays("2023-01-02", i), intl, { weekday: "long" }),
  }));
  const monthTitle = formatClinicDate(`${month}-01`, intl, { month: "long", year: "numeric" });
  const focusTarget =
    monthOf(focused) === month ? focused : (days.find((d) => d >= win.first) ?? days[0]);

  const legendFor = (s: DayStatus | "today") =>
    s === "today"
      ? labels.legend.today
      : s === "free"
        ? labels.legend.free
        : s === "full"
          ? labels.legend.full
          : s === "closed"
            ? labels.legend.closed
            : undefined;

  return (
    <div className={styles.bookingCalendar}>
      <div className={styles.bookingCalendarHead}>
        <button
          type="button"
          className={styles.bookingCalendarNav}
          onClick={() => setMonth(shiftMonth(month, -1))}
          disabled={month <= firstMonth}
          aria-label={labels.previous}
        >
          <Icon icon={ChevronLeft} size="md" flipInRtl />
        </button>
        <p className={styles.bookingCalendarMonth} aria-live="polite" id={`${labelledBy}-month`}>
          {monthTitle}
        </p>
        <button
          type="button"
          className={styles.bookingCalendarNav}
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={month >= lastMonth}
          aria-label={labels.next}
        >
          <Icon icon={ChevronRight} size="md" flipInRtl />
        </button>
      </div>

      {load.state === "error" ? (
        <div className={styles.bookingCalendarError} role="alert">
          <p>{labels.loadError}</p>
          <Button variant="secondary" onClick={retry}>
            {labels.retry}
          </Button>
        </div>
      ) : (
        <div
          ref={gridRef}
          role="grid"
          aria-labelledby={`${labelledBy} ${labelledBy}-month`}
          aria-busy={load.state === "loading" || undefined}
          className={styles.bookingCalendarGrid}
        >
          <div role="row" className={styles.bookingCalendarRow}>
            {weekdayNames.map((w) => (
              <span key={w.long} role="columnheader" className={styles.bookingCalendarWeekday}>
                <abbr title={w.long} className={styles.bookingCalendarAbbr}>
                  {w.short}
                </abbr>
              </span>
            ))}
          </div>
          {weeks.map((week, wi) => (
            <div role="row" key={wi} className={styles.bookingCalendarRow}>
              {week.map((date, di) => {
                if (!date) return <span role="gridcell" key={`e${di}`} />;
                if (load.state === "loading") {
                  return (
                    <span role="gridcell" key={date} className={styles.bookingCalendarCell}>
                      <Skeleton shape="block" className={styles.bookingCalendarSkeleton} />
                    </span>
                  );
                }
                const status = statusOf(date);
                const selectable = status === "free";
                const selected = date === value;
                const legend = legendFor(status);
                const name = formatClinicDate(date, intl, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                });
                return (
                  <span
                    role="gridcell"
                    key={date}
                    className={styles.bookingCalendarCell}
                    style={{ "--day": wi * 7 + di } as React.CSSProperties}
                  >
                    <button
                      type="button"
                      data-date={date}
                      data-status={status}
                      tabIndex={date === focusTarget ? 0 : -1}
                      aria-disabled={!selectable || undefined}
                      aria-pressed={selected}
                      aria-label={legend ? `${name}, ${legend}` : name}
                      className={clsx(
                        styles.bookingCalendarDay,
                        selected && styles.bookingCalendarDayIsSelected,
                      )}
                      onClick={() => {
                        setFocused(date);
                        if (selectable) onChange(date);
                      }}
                      onKeyDown={(e) => onKeyDown(e, date)}
                    >
                      <span aria-hidden="true">{Number(date.slice(8))}</span>
                      {status === "today" ? (
                        <Icon icon={Phone} size="sm" className={styles.bookingCalendarTag} />
                      ) : null}
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      )}

      <ul role="list" className={styles.bookingCalendarLegend}>
        <li className={styles.bookingCalendarLegendFree}>{labels.legend.free}</li>
        <li className={styles.bookingCalendarLegendFull}>{labels.legend.full}</li>
        <li className={styles.bookingCalendarLegendClosed}>{labels.legend.closed}</li>
      </ul>
      <p className={styles.bookingCalendarNote}>
        {labels.todayNote} {labels.windowNote}
      </p>
    </div>
  );
}
