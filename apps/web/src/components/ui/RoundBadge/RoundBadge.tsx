import clsx from "clsx";
import styles from "./RoundBadge.module.scss";

export interface RoundBadgeProps {
  label: string;
  value: string;
  detail?: string;
  className?: string;
}

/**
 * Round, slightly rotated badge: "Next free day · Tue 16 · 4 times left". Real data only.
 * A dashed ring around it turns once every 40 seconds; the text itself stays upright to read.
 */
export function RoundBadge({ label, value, detail, className }: RoundBadgeProps) {
  return (
    <div className={clsx(styles.roundBadge, className)} data-loop="badge">
      <span className={styles.roundBadgeLabel}>{label}</span>
      <span className={styles.roundBadgeValue}>{value}</span>
      {detail ? <span className={styles.roundBadgeDetail}>{detail}</span> : null}
    </div>
  );
}
