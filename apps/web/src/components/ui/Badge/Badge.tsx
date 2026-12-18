import clsx from "clsx";
import styles from "./Badge.module.scss";

export type BadgeTone = "neutral" | "accent" | "sage" | "onDark";

export interface BadgeProps {
  tone?: BadgeTone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const toneClass: Record<BadgeTone, string | undefined> = {
  neutral: styles.badgeNeutral,
  accent: styles.badgeAccent,
  sage: styles.badgeSage,
  onDark: styles.badgeOnDark,
};

/** Static label: "Open now", "Before", tile numbers. */
export function Badge({ tone = "neutral", icon, children, className }: BadgeProps) {
  return (
    <span className={clsx(styles.badge, toneClass[tone], className)}>
      {icon}
      {children}
    </span>
  );
}
