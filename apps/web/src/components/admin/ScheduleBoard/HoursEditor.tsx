"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { api } from "@/lib/admin/client";
import type { TimeRange, WeeklyHours } from "@/lib/admin/agenda";
import { X } from "lucide-react";
import { Icon } from "@/components/ui/Icon/Icon";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import styles from "./ScheduleBoard.module.scss";

/** Monday first, Sunday last, as the clinic reads its week. */
const ORDER = ["1", "2", "3", "4", "5", "6", "0"] as const;
type Day = (typeof ORDER)[number];
const DEFAULT: TimeRange[] = [
  { start: "09:00", end: "13:00" },
  { start: "15:00", end: "19:00" },
];

function invalid(ranges: TimeRange[]) {
  return ranges.some(
    (r, i) => !r.start || !r.end || r.start >= r.end || (i > 0 && r.start < ranges[i - 1]!.end),
  );
}

/** Weekly opening hours: a switch per day, a morning and an optional afternoon. Saves itself. */
export function HoursEditor({
  hours,
  onSaved,
}: {
  hours: WeeklyHours;
  onSaved: (h: WeeklyHours) => void;
}) {
  const t = useTranslations("admin.schedule");
  const tC = useTranslations("admin.common");
  const locale = useLocale() as Locale;
  const [draft, setDraft] = useState<WeeklyHours>(hours);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = useRef<number | undefined>(undefined);
  const dayName = (d: Day) =>
    new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
      new Date(Date.UTC(2026, 0, 4 + Number(d))),
    );
  const bad = ORDER.filter((d) => invalid(draft[d] ?? []));

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function change(day: Day, ranges: TimeRange[]) {
    const next = { ...draft, [day]: ranges };
    setDraft(next);
    setState("idle");
    window.clearTimeout(timer.current);
    if (ORDER.some((d) => invalid(next[d] ?? []))) return;
    // Wait for typing to settle so one edit saves once.
    timer.current = window.setTimeout(async () => {
      setState("saving");
      const res = await api<{ hours: WeeklyHours }>("/admin/schedule/hours", {
        method: "PUT",
        body: { hours: next },
      });
      setState(res.ok ? "saved" : "error");
      if (res.ok && res.data) onSaved(res.data.hours);
    }, 700);
  }

  function setTime(day: Day, i: number, key: keyof TimeRange, value: string) {
    const ranges = (draft[day] ?? []).map((r, j) => (j === i ? { ...r, [key]: value } : r));
    change(day, ranges);
  }

  return (
    <section className={styles.scheduleCard} aria-labelledby="hours-title">
      <header className={styles.scheduleCardHead}>
        <h2 id="hours-title" className={styles.scheduleCardTitle}>
          {t("hoursTitle")}
        </h2>
        <p className={styles.scheduleCardHint} role="status">
          {state === "saving"
            ? tC("loading")
            : state === "saved"
              ? tC("allSaved")
              : state === "error"
                ? tC("notSaved")
                : t("timezone")}
        </p>
      </header>
      <ul className={styles.scheduleRows}>
        {ORDER.map((day) => {
          const ranges = draft[day] ?? [];
          const open = ranges.length > 0;
          const name = dayName(day);
          return (
            <li key={day} className={styles.scheduleDay}>
              <span className={styles.scheduleDayName}>{name}</span>
              <Toggle
                tone="sage"
                label={t("openOn", { day: name })}
                hideLabel
                checked={open}
                onChange={(e) =>
                  change(day, e.target.checked ? DEFAULT.map((r) => ({ ...r })) : [])
                }
              />
              {open ? (
                <div className={styles.scheduleRanges}>
                  {ranges.map((r, i) => (
                    <span key={i} className={styles.scheduleRange}>
                      {i > 0 ? <span className={styles.scheduleAnd}>{t("and")}</span> : null}
                      <input
                        type="time"
                        step={300}
                        className={styles.scheduleTime}
                        value={r.start}
                        aria-label={t(i === 0 ? "morningFrom" : "afternoonFrom", { day: name })}
                        onChange={(e) => setTime(day, i, "start", e.target.value)}
                      />
                      <span aria-hidden="true">–</span>
                      <input
                        type="time"
                        step={300}
                        className={styles.scheduleTime}
                        value={r.end}
                        aria-label={t(i === 0 ? "morningTo" : "afternoonTo", { day: name })}
                        onChange={(e) => setTime(day, i, "end", e.target.value)}
                      />
                      {i > 0 ? (
                        <button
                          type="button"
                          className={styles.scheduleRemove}
                          aria-label={t("closeAfternoonOn", { day: name })}
                          title={t("closeAfternoon")}
                          onClick={() => change(day, ranges.slice(0, 1))}
                        >
                          <Icon icon={X} size="sm" />
                        </button>
                      ) : null}
                    </span>
                  ))}
                  {ranges.length === 1 ? (
                    <span className={styles.scheduleRange}>
                      <span className={styles.scheduleMuted}>{t("afternoonClosed")}</span>
                      <button
                        type="button"
                        className={styles.scheduleLink}
                        onClick={() => change(day, [...ranges, { start: "15:00", end: "19:00" }])}
                      >
                        {t("addAfternoon")}
                      </button>
                    </span>
                  ) : null}
                </div>
              ) : (
                <span className={styles.scheduleMuted}>{t("closedAllDay")}</span>
              )}
            </li>
          );
        })}
      </ul>
      {bad.length > 0 ? (
        <p className={styles.scheduleError} role="alert">
          {t("invalidHours", { days: bad.map(dayName).join(", ") })}
        </p>
      ) : null}
    </section>
  );
}
