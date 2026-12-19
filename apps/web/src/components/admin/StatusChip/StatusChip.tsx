import clsx from "clsx";
import type { AppointmentStatus } from "@/lib/data/schemas";
import styles from "./StatusChip.module.scss";

export type ChipStatus = AppointmentStatus | "free";

export interface StatusChipProps {
  status: ChipStatus;
  label: string;
  className?: string;
}

const toneClass: Record<ChipStatus, string | undefined> = {
  pending: styles.statusChipPending,
  confirmed: styles.statusChipConfirmed,
  active: styles.statusChipActive,
  completed: styles.statusChipDone,
  cancelled: styles.statusChipCancelled,
  no_show: styles.statusChipActive,
  free: styles.statusChipFree,
};

/** Status pill for visits. The key re-mounts it on change so the new state fades in. */
export function StatusChip({ status, label, className }: StatusChipProps) {
  return (
    <span key={status} className={clsx(styles.statusChip, toneClass[status], className)}>
      {label}
    </span>
  );
}
