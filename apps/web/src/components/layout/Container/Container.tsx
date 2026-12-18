import clsx from "clsx";
import styles from "./Container.module.scss";

export interface ContainerProps {
  width?: "wide" | "narrow";
  as?: "div" | "section" | "header" | "footer" | "nav";
  className?: string;
  children: React.ReactNode;
}

const widthClass = { wide: styles.containerWide, narrow: styles.containerNarrow } as const;

/** Centered content column with the page gutters. */
export function Container({
  width = "wide",
  as: Tag = "div",
  className,
  children,
}: ContainerProps) {
  return <Tag className={clsx(styles.container, widthClass[width], className)}>{children}</Tag>;
}
