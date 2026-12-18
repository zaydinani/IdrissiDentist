import clsx from "clsx";
import styles from "./TimedSteps.module.scss";

export interface TimedStep {
  minutes: number;
  label: string;
  title: string;
  text: string;
}

export interface TimedStepsProps {
  items: TimedStep[];
  /** Accessible summary of the bar, e.g. "About 35 minutes in all". */
  total: string;
  className?: string;
}

/** A visit split into timed parts: a bar whose segments match the minutes, then one card per part. */
export function TimedSteps({ items, total, className }: TimedStepsProps) {
  const sum = items.reduce((n, s) => n + s.minutes, 0) || 1;
  return (
    <div className={clsx(styles.timedSteps, className)}>
      <div className={styles.timedStepsBar} role="img" aria-label={total}>
        {items.map((step, i) => (
          <span
            key={step.title}
            className={styles.timedStepsSegment}
            data-tone={Math.min(i, 4)}
            style={{ flexGrow: step.minutes / sum }}
          />
        ))}
      </div>
      <ol className={styles.timedStepsList}>
        {items.map((step, i) => (
          <li
            key={step.title}
            className={i === items.length - 1 ? styles.timedStepsCardIsLast : styles.timedStepsCard}
            data-scheme={i === items.length - 1 ? "ink" : undefined}
            data-reveal="rise"
          >
            <span className={styles.timedStepsMinutes}>{step.label}</span>
            <h3 className={styles.timedStepsTitle}>{step.title}</h3>
            <p className={styles.timedStepsText}>{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
