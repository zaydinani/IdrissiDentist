import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { Icon } from "../Icon/Icon";
import styles from "./Select.module.scss";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "className" | "children"
> {
  options: SelectOption[];
  invalid?: boolean;
  className?: string;
}

/** Native select (best on phones), restyled. */
export function Select({ options, invalid = false, className, ...rest }: SelectProps) {
  return (
    <div className={clsx(styles.select, className)}>
      <select
        className={clsx(styles.selectControl, invalid && styles.selectIsInvalid)}
        aria-invalid={invalid || undefined}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className={styles.selectIcon}>
        <Icon icon={ChevronDown} size="sm" />
      </span>
    </div>
  );
}
