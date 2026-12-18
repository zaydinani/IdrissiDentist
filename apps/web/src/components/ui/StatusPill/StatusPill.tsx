import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import { CalendarCheck, CalendarX, Check, CircleDot, Clock, Lock, UserX } from "lucide-react";
import type { AppointmentStatus, DayStatus } from "@/lib/data/schemas";
import { Icon } from "../Icon/Icon";
import styles from "./StatusPill.module.scss";

export type StatusKind = AppointmentStatus | Extract<DayStatus, "free" | "full" | "closed">;

export interface StatusPillProps {
  status: StatusKind;
  /** Translated label: colour is never the only signal. */
  label: string;
  className?: string;
}

const look: Record<StatusKind, { icon: LucideIcon; className: string | undefined }> = {
  pending: { icon: Clock, className: styles.statusPillPending },
  confirmed: { icon: CalendarCheck, className: styles.statusPillConfirmed },
  active: { icon: CircleDot, className: styles.statusPillConfirmed },
  completed: { icon: Check, className: styles.statusPillDone },
  cancelled: { icon: CalendarX, className: styles.statusPillCancelled },
  no_show: { icon: UserX, className: styles.statusPillCancelled },
  free: { icon: CalendarCheck, className: styles.statusPillFree },
  full: { icon: CalendarX, className: styles.statusPillDone },
  closed: { icon: Lock, className: styles.statusPillDone },
};

export function StatusPill({ status, label, className }: StatusPillProps) {
  const { icon, className: tone } = look[status];
  return (
    <span className={clsx(styles.statusPill, tone, className)}>
      <Icon icon={icon} size="sm" />
      {label}
    </span>
  );
}
