import clsx from "clsx";
import styles from "./Chip.module.scss";

export interface ChipProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "className"
> {
  selected?: boolean;
  className?: string;
}

/**
 * Selectable pill (reason picker, time slots). Stateless: the parent owns selection,
 * so it renders on the server and inside client components alike.
 */
export function Chip({
  selected = false,
  className,
  children,
  type = "button",
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      className={clsx(styles.chip, selected && styles.chipIsSelected, className)}
      aria-pressed={selected}
      {...rest}
    >
      {children}
    </button>
  );
}
