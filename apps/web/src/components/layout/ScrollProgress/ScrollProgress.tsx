import { SMILE_PATH, SMILE_STROKE_WIDTH, SMILE_VIEWBOX } from "@/lib/brand/smile";
import styles from "./ScrollProgress.module.scss";

/**
 * Long pages (Care, Legal, Privacy): a thin smile line along the top of the window fills in as
 * you read. Pure CSS (a scroll-driven animation); browsers without it simply show nothing.
 */
export function ScrollProgress() {
  return (
    <div className={styles.scrollProgress} aria-hidden="true">
      <div className={styles.scrollProgressFill}>
        <svg
          className={styles.scrollProgressSvg}
          viewBox={`0 0 ${SMILE_VIEWBOX.width} ${SMILE_VIEWBOX.height}`}
          preserveAspectRatio="none"
          focusable="false"
        >
          <path d={SMILE_PATH} strokeWidth={SMILE_STROKE_WIDTH} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  );
}
