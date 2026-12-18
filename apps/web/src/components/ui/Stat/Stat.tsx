import clsx from "clsx";
import styles from "./Stat.module.scss";

export interface StatProps {
  value: string;
  /** Small unit after the number, e.g. "min". Shown in clay. */
  unit?: string;
  caption: string;
  className?: string;
}

/** Big number + caption (about section: 2019 · 2 · 5 · 30 min). */
export function Stat({ value, unit, caption, className }: StatProps) {
  return (
    <div className={clsx(styles.stat, className)}>
      <p className={styles.statValue}>
        {value}
        {unit ? <span className={styles.statUnit}> {unit}</span> : null}
      </p>
      <p className={styles.statCaption}>{caption}</p>
    </div>
  );
}
