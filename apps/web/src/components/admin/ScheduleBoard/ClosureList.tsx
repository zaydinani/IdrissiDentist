"use client";

import { useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { api } from "@/lib/admin/client";
import { dayLabel } from "@/lib/admin/format";
import { useToast } from "@/components/ui/Toast/Toast";
import { EmptyState } from "../EmptyState/EmptyState";
import styles from "./ScheduleBoard.module.scss";

export interface ScheduleClosure {
  id: string;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  kind: "holiday" | "blocked" | "away";
  reason: string;
  practitionerId: string | null;
  practitionerName: string | null;
}

const kindClass = {
  holiday: styles.scheduleKindHoliday,
  blocked: styles.scheduleKindBlocked,
  away: styles.scheduleKindAway,
} as const;

/** Upcoming closures with a two-step Remove (nothing is removed by a single slip). */
export function ClosureList({
  closures,
  onRemoved,
}: {
  closures: ScheduleClosure[];
  onRemoved: () => void;
}) {
  const t = useTranslations("admin.schedule");
  const tA = useTranslations("admin.actions");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const [asking, setAsking] = useState<string | null>(null);

  const day = (d: string) => dayLabel(d, locale, "short");
  async function remove(c: ScheduleClosure) {
    const res = await api(`/admin/closures/${c.id}`, { method: "DELETE" });
    setAsking(null);
    if (res.ok) {
      toast.show(t("removed"));
      onRemoved();
    } else toast.show(tA("failed"), "error");
  }

  function when(c: ScheduleClosure) {
    if (c.practitionerName && !c.startTime) return t("onlyFor", { name: c.practitionerName });
    const period = !c.startTime
      ? t("allDay")
      : c.startTime < "13:00" && c.endTime! <= "13:00"
        ? t("morning")
        : c.startTime >= "13:00"
          ? t("afternoon")
          : `${c.startTime}–${c.endTime}`;
    return c.practitionerName ? `${period} · ${c.practitionerName}` : period;
  }

  return (
    <section className={styles.scheduleCard} aria-labelledby="closures-title">
      <header className={styles.scheduleCardHead}>
        <h2 id="closures-title" className={styles.scheduleCardTitle}>
          {t("closuresTitle")}
        </h2>
        <p className={styles.scheduleCardHint}>{t("closuresHint")}</p>
      </header>
      {closures.length === 0 ? (
        <EmptyState compact title={t("noClosures")} text={t("noClosuresText")} />
      ) : (
        <ul className={styles.scheduleRows}>
          {closures.map((c) => (
            <li key={c.id} className={styles.scheduleClosure}>
              <span className={styles.schedulePersonName}>
                {c.endDate !== c.startDate
                  ? `${day(c.startDate)} – ${day(c.endDate)}`
                  : day(c.startDate)}
              </span>
              <span className={styles.scheduleMuted}>{when(c)}</span>
              <span>{c.reason}</span>
              <span className={clsx(styles.scheduleKind, kindClass[c.kind])}>
                {t(`kind.${c.kind}`)}
              </span>
              {asking === c.id ? (
                <span className={styles.scheduleConfirm}>
                  <button
                    type="button"
                    className={styles.scheduleDanger}
                    onClick={() => void remove(c)}
                  >
                    {t("confirmRemove")}
                  </button>
                  <button
                    type="button"
                    className={styles.scheduleLink}
                    onClick={() => setAsking(null)}
                  >
                    {tA("keep")}
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  className={styles.scheduleLink}
                  onClick={() => setAsking(c.id)}
                  aria-label={t("removeFor", { reason: c.reason })}
                >
                  {t("remove")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
