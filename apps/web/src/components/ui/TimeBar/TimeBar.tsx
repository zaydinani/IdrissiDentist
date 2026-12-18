import clsx from "clsx";
import styles from "./TimeBar.module.scss";

export interface TimeBarProps {
  /** Tick labels along the bar, e.g. ["0 min", "10", "20", "30 min"]. */
  ticks: string[];
  /** Accessible summary, e.g. "A first visit takes about 30 minutes". */
  label: string;
  className?: string;
}

/** The first-visit time bar. Grows from the start edge when it scrolls into view. */
export function TimeBar({ ticks, label, className }: TimeBarProps) {
  return (
    <figure className={clsx(styles.timeBar, className)} aria-label={label} role="img">
      <div className={styles.timeBarTrack}>
        <span className={styles.timeBarFill} data-reveal="grow" />
      </div>
      <div className={styles.timeBarTicks} aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick} className={styles.timeBarTick}>
            {tick}
          </span>
        ))}
      </div>
    </figure>
  );
}
