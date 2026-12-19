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
  /** Hero and footer edges: the curve slowly deepens and relaxes, like breathing. */
  breathe?: boolean;
  /** 404: the upside-down line turns into a real smile on hover or tap. */
  flipOnHover?: boolean;
  className?: string;
}

const variantClass: Record<SmileLineVariant, string | undefined> = {
  underline: styles.smileLineUnderline,
  divider: styles.smileLineDivider,
  edge: styles.smileLineEdge,
  art: styles.smileLineArt,
  inline: styles.smileLineInline,
};

/**
 * The brand motif, always the same path. Decorative: hidden from assistive tech.
 * Mirroring and the right-to-left flip sit on the body, so the draw-in (a clip window sliding
 * open) and the breathing (a vertical scale) work the same way in every orientation.
 */
export function SmileLine({
  variant = "divider",
  mirrored = false,
  draw = false,
  breathe = false,
  flipOnHover = false,
  className,
}: SmileLineProps) {
  const viewBox = `0 0 ${SMILE_VIEWBOX.width} ${SMILE_VIEWBOX.height}`;
  const nonScaling = variant === "edge" || variant === "art" ? "non-scaling-stroke" : undefined;
  return (
    <span
      className={clsx(
        styles.smileLine,
        variantClass[variant],
        mirrored && styles.smileLineIsMirrored,
        breathe && styles.smileLineBreathes,
        flipOnHover && styles.smileLineFlips,
        className,
      )}
      aria-hidden="true"
      {...(draw ? { "data-reveal": "draw" } : {})}
      {...(breathe ? { "data-loop": "edge" } : {})}
    >
      <span className={styles.smileLineBody}>
        {variant === "edge" ? (
          <svg
            className={styles.smileLineSvg}
            viewBox={viewBox}
            preserveAspectRatio="none"
            focusable="false"
          >
            <path className={styles.smileLineArea} d={SMILE_EDGE_AREA} />
          </svg>
        ) : null}
        <span className={styles.smileLineClip}>
          <svg
            className={clsx(styles.smileLineSvg, styles.smileLineStrokeSvg)}
            viewBox={viewBox}
            preserveAspectRatio="none"
            focusable="false"
          >
            <path
              className={styles.smileLineStroke}
              d={SMILE_PATH}
              strokeWidth={SMILE_STROKE_WIDTH}
              vectorEffect={nonScaling}
            />
          </svg>
        </span>
      </span>
    </span>
  );
}
