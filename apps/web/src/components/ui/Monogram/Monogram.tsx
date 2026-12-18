import clsx from "clsx";
import styles from "./Monogram.module.scss";

export interface MonogramProps {
  size?: "sm" | "md";
  className?: string;
}

const sizeClass = { sm: styles.monogramSm, md: styles.monogramMd } as const;

/** A lowercase "i" inside an arch: dashboard header and app shortcuts. */
export function Monogram({ size = "md", className }: MonogramProps) {
  return (
    <span className={clsx(styles.monogram, sizeClass[size], className)} aria-hidden="true">
      <span className={styles.monogramLetter}>i</span>
    </span>
  );
}
