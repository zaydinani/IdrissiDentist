import clsx from "clsx";
import styles from "./Checkbox.module.scss";

export interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "className" | "type"
> {
  label: React.ReactNode;
  invalid?: boolean;
  className?: string;
}

/** Native checkbox, restyled; the whole label row is the 44px target. */
export function Checkbox({ label, invalid = false, className, id, ...rest }: CheckboxProps) {
  return (
    <label
      className={clsx(styles.checkbox, invalid && styles.checkboxIsInvalid, className)}
      htmlFor={id}
    >
      <input
        id={id}
        type="checkbox"
        className={styles.checkboxInput}
        aria-invalid={invalid || undefined}
        {...rest}
      />
      <span className={styles.checkboxLabel}>{label}</span>
    </label>
  );
}
