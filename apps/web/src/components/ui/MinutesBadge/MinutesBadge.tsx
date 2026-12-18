import clsx from "clsx";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./MinutesBadge.module.scss";

export interface MinutesBadgeProps {
  /** "30" */
  value: string;
  /** "Minutes, unhurried" */
  label: string;
  className?: string;
}

/** A large dark disc with a stitched clay ring: the length of a first visit, at a glance. */
export function MinutesBadge({ value, label, className }: MinutesBadgeProps) {
  return (
    <div className={clsx(styles.minutesBadge, className)} data-scheme="ink">
      <span className={styles.minutesBadgeRing} aria-hidden="true" />
      <span className={styles.minutesBadgeValue}>{value}</span>
      <span className={styles.minutesBadgeLabel}>{label}</span>
      <SmileLine variant="inline" draw className={styles.minutesBadgeSmile} />
    </div>
  );
}
