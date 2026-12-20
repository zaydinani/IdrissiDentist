"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { api } from "@/lib/admin/client";
import { useToast } from "@/components/ui/Toast/Toast";
import { StaffAvatar } from "../StaffAvatar/StaffAvatar";
import styles from "./ScheduleBoard.module.scss";

export interface SchedulePerson {
  id: string;
  name: string;
  roleLabel: Record<Locale, string>;
  workDays: number[];
  bookable: boolean;
  hasUser: boolean;
}

const WEEK = [1, 2, 3, 4, 5, 6];

/** Which days each person works. Online booking only offers a dentist on their days. */
export function WorkDays({ people, onSaved }: { people: SchedulePerson[]; onSaved: () => void }) {
  const t = useTranslations("admin.schedule");
  const tA = useTranslations("admin.actions");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const [days, setDays] = useState<Record<string, number[]>>({});
  // Latest choice per person, ahead of the next render (two quick clicks must both count).
  const latest = useRef<Record<string, number[]>>({});
  const dow = (d: number) =>
    new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(
      new Date(Date.UTC(2026, 0, 4 + d)),
    );

  async function toggle(p: SchedulePerson, day: number) {
    const current = latest.current[p.id] ?? days[p.id] ?? p.workDays;
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort();
    latest.current = { ...latest.current, [p.id]: next };
    setDays((prev) => ({ ...prev, [p.id]: next }));
    const res = await api(`/admin/practitioners/${p.id}/days`, {
      method: "PUT",
      body: { workDays: next },
    });
    if (res.ok) onSaved();
    else {
      latest.current = { ...latest.current, [p.id]: current };
      setDays((prev) => ({ ...prev, [p.id]: current }));
      toast.show(tA("failed"), "error");
    }
  }

  return (
    <section className={styles.scheduleCard} aria-labelledby="days-title">
      <header className={styles.scheduleCardHead}>
        <h2 id="days-title" className={styles.scheduleCardTitle}>
          {t("daysTitle")}
        </h2>
        <p className={styles.scheduleCardHint}>{t("daysHint")}</p>
      </header>
      <ul className={styles.scheduleRows}>
        {people.map((p) => {
          const current = days[p.id] ?? p.workDays;
          return (
            <li key={p.id} className={styles.schedulePerson}>
              <StaffAvatar id={p.id} name={p.name} />
              <span className={styles.schedulePersonText}>
                <span className={styles.schedulePersonName}>{p.name}</span>
                <span className={styles.scheduleMuted}>
                  {p.roleLabel[locale] ?? p.roleLabel.en} ·{" "}
                  {p.bookable ? t("bookable") : t("notBookable")}
                </span>
              </span>
              <span
                className={styles.scheduleWeek}
                role="group"
                aria-label={t("daysFor", { name: p.name })}
              >
                {WEEK.map((d) => {
                  const on = current.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={on}
                      className={clsx(styles.scheduleWeekDay, on && styles.scheduleWeekDayIsOn)}
                      onClick={() => void toggle(p, d)}
                    >
                      {dow(d)}
                    </button>
                  );
                })}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
