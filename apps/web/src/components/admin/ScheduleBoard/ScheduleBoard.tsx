"use client";

import { useTranslations } from "next-intl";
import { useAdminData } from "@/lib/admin/client";
import type { WeeklyHours } from "@/lib/admin/agenda";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { useShell } from "../AdminShell/shell-context";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import { BlockTimeForm } from "./BlockTimeForm";
import { ClosureList, type ScheduleClosure } from "./ClosureList";
import { HoursEditor } from "./HoursEditor";
import { WorkDays, type SchedulePerson } from "./WorkDays";
import styles from "./ScheduleBoard.module.scss";

export interface ScheduleData {
  hours: WeeklyHours;
  closures: ScheduleClosure[];
  practitioners: SchedulePerson[];
}

/** Opening hours, who works when, closures and blocked time (owner only). */
export function ScheduleBoard() {
  const t = useTranslations("admin.schedule");
  const tC = useTranslations("admin.common");
  const { version, changed } = useShell();
  const schedule = useAdminData<ScheduleData>(`/admin/schedule?v=${version}`);
  const d = schedule.data;

  return (
    <div className={styles.schedule}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={<p className={styles.scheduleLead}>{t("lead")}</p>}
      />
      <div className={styles.scheduleGrid}>
        <div className={styles.scheduleMain}>
          {!d && schedule.loading ? (
            <div className={styles.scheduleCard} aria-busy="true">
              <Skeleton shape="title" />
              <Skeleton shape="block" count={4} />
            </div>
          ) : !d ? (
            <EmptyState title={tC("errorTitle")} text={tC("errorBody")} />
          ) : (
            <>
              <HoursEditor
                key={JSON.stringify(d.hours)}
                hours={d.hours}
                onSaved={(hours) => schedule.setData({ ...d, hours })}
              />
              <WorkDays people={d.practitioners} onSaved={changed} />
              <ClosureList closures={d.closures} onRemoved={changed} />
            </>
          )}
        </div>
        <aside className={styles.scheduleAside}>
          <BlockTimeForm
            hours={d?.hours ?? null}
            people={(d?.practitioners ?? []).filter((p) => p.bookable)}
            onSaved={changed}
          />
          <section className={styles.scheduleNote} data-scheme="sage">
            <h2 className={styles.scheduleNoteTitle}>{t("websiteTitle")}</h2>
            <p>{t("websiteText")}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
