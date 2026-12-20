import { useId } from "react";
import clsx from "clsx";
import styles from "./Toggle.module.scss";

export interface ToggleProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "className" | "type" | "role"
> {
  label: string;
  /** One line under the label, announced with the switch. */
  hint?: string;
  /** Keep the label for screen readers only, when a table row already names the switch. */
  hideLabel?: boolean;
  /** "sage" for the staff dashboard, where clay is kept for actions. */
  tone?: "accent" | "sage";
  className?: string;
}

const TONES = { accent: undefined, sage: styles.toggleIsSage } as const;

/** On/off switch built on a checkbox with role="switch" ("Booking for a child?"). */
export function Toggle({
  label,
  hint,
  hideLabel = false,
  tone = "accent",
  className,
  id,
  ...rest
}: ToggleProps) {
  const hintId = useId();
  return (
    <label className={clsx(styles.toggle, TONES[tone], className)} htmlFor={id}>
      <span className={clsx(styles.toggleText, hideLabel && styles.toggleTextIsHidden)}>
        <span className={styles.toggleLabel}>{label}</span>
        {hint ? (
          <span id={hintId} className={styles.toggleHint}>
            {hint}
          </span>
        ) : null}
      </span>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className={styles.toggleInput}
        aria-describedby={hint ? hintId : undefined}
        {...rest}
      />
      <span className={styles.toggleTrack} aria-hidden="true">
        <span className={styles.toggleThumb} />
      </span>
    </label>
  );
}
