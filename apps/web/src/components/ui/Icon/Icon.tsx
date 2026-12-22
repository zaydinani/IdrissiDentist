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

/**
 * How the icon moves when its link or button is hovered (styles/base/_icons.scss): phones
 * ring, pins bounce, clocks tick, arrows nudge, the theme sun and moon spin, the rest pop.
 */
export function iconMotion(name: string | undefined): string {
  const n = (name ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (/^(arrow|chevron)/.test(n)) return "nudge";
  if (n.includes("phone")) return "ring";
  if (/(mappin|navigation|locate|map)/.test(n)) return "bounce";
  if (/(clock|calendar|timer|hourglass)/.test(n)) return "tick";
  if (/^(sun|moon|sunmoon|refresh|rotate)/.test(n)) return "spin";
  if (/^(plus|minus|x)$/.test(n)) return "still";
  return "pop";
}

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
      data-icon={iconMotion(Glyph.displayName)}
    />
  );
}
