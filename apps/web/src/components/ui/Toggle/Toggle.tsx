import clsx from "clsx";
import styles from "./Toggle.module.scss";

export interface ToggleProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "className" | "type" | "role"
> {
  label: string;
  className?: string;
}

/** On/off switch built on a checkbox with role="switch" ("Booking for a child?"). */
export function Toggle({ label, className, id, ...rest }: ToggleProps) {
  return (
    <label className={clsx(styles.toggle, className)} htmlFor={id}>
      <span className={styles.toggleLabel}>{label}</span>
      <input id={id} type="checkbox" role="switch" className={styles.toggleInput} {...rest} />
      <span className={styles.toggleTrack} aria-hidden="true">
        <span className={styles.toggleThumb} />
      </span>
    </label>
  );
}
