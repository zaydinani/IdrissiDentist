import styles from "./VisuallyHidden.module.scss";

export interface VisuallyHiddenProps {
  children: React.ReactNode;
  as?: "span" | "div" | "h2" | "h3" | "p";
}

/** Text for screen readers only. */
export function VisuallyHidden({ children, as: Tag = "span" }: VisuallyHiddenProps) {
  return <Tag className={styles.visuallyHidden}>{children}</Tag>;
}
