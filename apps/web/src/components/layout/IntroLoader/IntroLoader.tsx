"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { SMILE_PATH, SMILE_STROKE_WIDTH, SMILE_VIEWBOX } from "@/lib/brand/smile";
import styles from "./IntroLoader.module.scss";

/** Slightly longer than the CSS timeline, which ends at ~1.54s. */
const TOTAL_MS = 1600;

function finish() {
  document.documentElement.removeAttribute("data-intro");
}

/**
 * Clay screen, the smile line draws, then the screen opens like a zipper.
 * Visible only while <html data-intro> is set (by the head script, first visit per
 * session, never with reduced motion). The page renders underneath, so LCP is unaffected.
 * Pure CSS animation; this leaf only handles Skip / click anywhere and cleanup.
 */
export function IntroLoader() {
  const t = useTranslations("intro");

  useEffect(() => {
    if (!document.documentElement.hasAttribute("data-intro")) return;
    const id = window.setTimeout(finish, TOTAL_MS);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className={styles.introLoader} data-scheme="clay" onClick={finish}>
      <div className={styles.introLoaderTop} />
      <div className={styles.introLoaderBottom}>
        <button type="button" className={styles.introLoaderSkip} onClick={finish}>
          {t("skip")}
        </button>
      </div>
      <div className={styles.introLoaderLine} aria-hidden="true">
        <span className={styles.introLoaderClip}>
          <svg
            className={styles.introLoaderSvg}
            viewBox={`0 0 ${SMILE_VIEWBOX.width} ${SMILE_VIEWBOX.height}`}
            focusable="false"
          >
            <path d={SMILE_PATH} strokeWidth={SMILE_STROKE_WIDTH} />
          </svg>
        </span>
      </div>
    </div>
  );
}
