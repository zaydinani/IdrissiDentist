import clsx from "clsx";
import styles from "./Eyebrow.module.scss";

export interface EyebrowProps {
  children: React.ReactNode;
  tone?: "accent" | "muted";
  as?: "p" | "span";
  className?: string;
}

const toneClass = { accent: styles.eyebrowAccent, muted: styles.eyebrowMuted } as const;

/** Small-caps label above a section heading. */
export function Eyebrow({ children, tone = "accent", as: Tag = "p", className }: EyebrowProps) {
  return <Tag className={clsx(styles.eyebrow, toneClass[tone], className)}>{children}</Tag>;
}
