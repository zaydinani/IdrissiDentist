import clsx from "clsx";
import { SMILE_EDGE_AREA, SMILE_PATH, SMILE_STROKE_WIDTH, SMILE_VIEWBOX } from "@/lib/brand/smile";
import styles from "./SmileLine.module.scss";

export type SmileLineVariant = "underline" | "divider" | "edge" | "art" | "inline";

export interface SmileLineProps {
  variant?: SmileLineVariant;
  /** Footer top edge and the 404 page use the line upside down. */
  mirrored?: boolean;
  /** Draw in when scrolled into view (once). Off with reduced motion. */
  draw?: boolean;
  className?: string;
}

const variantClass: Record<SmileLineVariant, string | undefined> = {
  underline: styles.smileLineUnderline,
  divider: styles.smileLineDivider,
  edge: styles.smileLineEdge,
  art: styles.smileLineArt,
  inline: styles.smileLineInline,
};

/** The brand motif. Decorative: hidden from assistive tech. */
export function SmileLine({
  variant = "divider",
  mirrored = false,
  draw = false,
  className,
}: SmileLineProps) {
  const viewBox = `0 0 ${SMILE_VIEWBOX.width} ${SMILE_VIEWBOX.height}`;
  return (
    <span
      className={clsx(
        styles.smileLine,
        variantClass[variant],
        mirrored && styles.smileLineIsMirrored,
        className,
      )}
      aria-hidden="true"
      {...(draw ? { "data-reveal": "draw" } : {})}
    >
      <span className={styles.smileLineClip}>
        <svg
          className={styles.smileLineSvg}
          viewBox={viewBox}
          preserveAspectRatio="none"
          focusable="false"
        >
          {variant === "edge" ? (
            <path className={styles.smileLineArea} d={SMILE_EDGE_AREA} />
          ) : null}
          <path
            className={styles.smileLineStroke}
            d={SMILE_PATH}
            strokeWidth={SMILE_STROKE_WIDTH}
            vectorEffect={
              variant === "edge" || variant === "art" ? "non-scaling-stroke" : undefined
            }
          />
        </svg>
      </span>
    </span>
  );
}
