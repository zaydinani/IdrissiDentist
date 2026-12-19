"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import styles from "./StatTile.module.scss";

export type StatTone = "plain" | "sage" | "clay" | "sand";

export interface StatTileProps {
  value: number;
  label: string;
  tone?: StatTone;
  href?: string;
}

const toneScheme: Record<StatTone, string | undefined> = {
  plain: undefined,
  sage: "sage",
  clay: "clay",
  sand: "sand",
};

/** Big number tile. Counts up once when it first appears (not with reduced motion). */
export function StatTile({ value, label, tone = "plain" }: StatTileProps) {
  const [shown, setShown] = useState(value);
  const first = useRef(true);

  useEffect(() => {
    if (!first.current || value === 0) {
      setShown(value);
      return;
    }
    first.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 700);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <div
      className={clsx(styles.statTile, tone === "plain" && styles.statTileIsPlain)}
      data-scheme={toneScheme[tone]}
    >
      <p className={styles.statTileValue} aria-hidden="true">
        {shown}
      </p>
      <p className={styles.statTileLabel}>
        <span className={styles.statTileHidden}>{value} </span>
        {label}
      </p>
    </div>
  );
}
