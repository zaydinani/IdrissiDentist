import type { LucideIcon } from "lucide-react";
import clsx from "clsx";
import styles from "./Icon.module.scss";

export type IconSize = "sm" | "md" | "lg";

export interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  /** Arrows and chevrons point the other way in Arabic. */
  flipInRtl?: boolean;
  /** Give a label only when the icon carries meaning on its own. */
  label?: string;
  className?: string;
}

const pixelSize: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

export function Icon({ icon: Glyph, size = "md", flipInRtl = false, label, className }: IconProps) {
  return (
    <Glyph
      className={clsx(styles.icon, flipInRtl && styles.iconFlipInRtl, className)}
      width={pixelSize[size]}
      height={pixelSize[size]}
      strokeWidth={1.75}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable="false"
    />
  );
}
