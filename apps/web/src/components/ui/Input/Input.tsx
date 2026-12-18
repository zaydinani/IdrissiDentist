import clsx from "clsx";
import styles from "./Input.module.scss";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "className"> {
  invalid?: boolean;
  className?: string;
}

/** Text, email and phone input. For phone use type="tel" inputMode="tel" autoComplete="tel". */
export function Input({ invalid = false, className, ...rest }: InputProps) {
  return (
    <input
      className={clsx(styles.input, invalid && styles.inputIsInvalid, className)}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
}
