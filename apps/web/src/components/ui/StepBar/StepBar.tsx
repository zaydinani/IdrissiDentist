import clsx from "clsx";
import styles from "./StepBar.module.scss";

export interface StepBarProps {
  steps: readonly string[];
  /** 1-based. */
  current: number;
  /** Accessible name, e.g. "Booking steps". */
  label: string;
  className?: string;
}

/** Thin bars over numbered labels; done steps and the current one are filled. */
export function StepBar({ steps, current, label, className }: StepBarProps) {
  return (
    <ol className={clsx(styles.stepBar, className)} aria-label={label}>
      {steps.map((name, i) => {
        const n = i + 1;
        const state =
          n < current
            ? styles.stepBarItemIsDone
            : n === current
              ? styles.stepBarItemIsCurrent
              : undefined;
        return (
          <li
            key={name}
            className={clsx(styles.stepBarItem, state)}
            aria-current={n === current ? "step" : undefined}
          >
            <span className={styles.stepBarTrack} aria-hidden="true" />
            <span className={styles.stepBarLabel}>
              {n}. {name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
