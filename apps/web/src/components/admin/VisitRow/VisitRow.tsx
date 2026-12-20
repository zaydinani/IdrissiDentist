"use client";

import clsx from "clsx";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import { Link } from "@/lib/i18n/navigation";
import { clinicTime, minutesBetween } from "@/lib/admin/format";
import { Icon } from "@/components/ui/Icon/Icon";
import { StatusChip } from "../StatusChip/StatusChip";
import { VisitActions } from "../VisitActions/VisitActions";
import styles from "./VisitRow.module.scss";

export type VisitRowProps =
  | { kind: "visit"; visit: AppointmentRow; onChanged: () => void; index: number }
  | { kind: "gap"; startsAt: string; endsAt: string; onAdd: () => void; index: number };

const barClass = {
  pending: styles.visitRowBarPending,
  confirmed: styles.visitRowBarConfirmed,
  active: styles.visitRowBarActive,
  completed: styles.visitRowBarDone,
  cancelled: styles.visitRowBarDone,
  no_show: styles.visitRowBarDone,
} as const;

/** One line of Today's list: time, patient, status and the next action (or a free gap). */
export function VisitRow(props: VisitRowProps) {
  const t = useTranslations("admin");
  const style = { "--row-index": props.index } as React.CSSProperties;

  if (props.kind === "gap") {
    return (
      <li className={clsx(styles.visitRow, styles.visitRowIsGap)} style={style}>
        <p className={styles.visitRowTime}>
          <span className={styles.visitRowClock}>{clinicTime(props.startsAt)}</span>
          <span className={styles.visitRowDuration}>
            {t("common.min", { n: minutesBetween(props.startsAt, props.endsAt) })}
          </span>
        </p>
        <span className={styles.visitRowBar} aria-hidden="true" />
        <div className={styles.visitRowWho}>
          <p className={styles.visitRowName}>{t("today.freeTitle")}</p>
          <p className={styles.visitRowSub}>{t("today.freeText")}</p>
        </div>
        <StatusChip status="free" label={t("status.free")} className={styles.visitRowChip} />
        <div className={styles.visitRowActions}>
          <button type="button" className={styles.visitRowAdd} onClick={props.onAdd}>
            <Icon icon={Plus} size="sm" />
            {t("today.addBooking")}
          </button>
        </div>
      </li>
    );
  }

  const v = props.visit;
  const cancelled = v.status === "cancelled" || v.status === "no_show";
  const name = v.patient.childFirstName ?? v.patient.fullName;
  const sub = [
    v.serviceName,
    v.patient.childFirstName ? t("common.bookedBy", { name: v.patient.fullName }) : null,
    cancelled && v.status === "cancelled"
      ? (v.cancelReason ?? t(`via.${v.source}`))
      : t(`via.${v.source}`),
  ]
    .filter(Boolean)
    .join(" · ");
  const label = v.status === "pending" ? t("status.pendingShort") : t(`status.${v.status}`);

  return (
    <li
      className={clsx(
        styles.visitRow,
        v.status === "active" && styles.visitRowIsActive,
        cancelled && styles.visitRowIsCancelled,
      )}
      style={style}
    >
      <p className={styles.visitRowTime}>
        <span className={styles.visitRowClock}>{clinicTime(v.startsAt)}</span>
        <span className={styles.visitRowDuration}>
          {t("common.min", { n: minutesBetween(v.startsAt, v.endsAt) })}
        </span>
      </p>
      <span className={clsx(styles.visitRowBar, barClass[v.status])} aria-hidden="true" />
      <div className={styles.visitRowWho}>
        <Link href={`/admin/appointments/${v.id}`} className={styles.visitRowName}>
          {name}
        </Link>
        <p className={styles.visitRowSub}>{sub}</p>
      </div>
      <StatusChip status={v.status} label={label} className={styles.visitRowChip} />
      <div className={styles.visitRowActions}>
        {cancelled ? null : <VisitActions visit={v} onChanged={props.onChanged} />}
      </div>
    </li>
  );
}
