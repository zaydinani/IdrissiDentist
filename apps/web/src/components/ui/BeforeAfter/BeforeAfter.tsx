"use client";

import { useCallback, useId, useRef, useState } from "react";
import clsx from "clsx";
import { ChevronsLeftRight } from "lucide-react";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Icon } from "../Icon/Icon";
import { Media } from "../Media/Media";
import styles from "./BeforeAfter.module.scss";

export interface BeforeAfterProps {
  before: MediaData;
  after: MediaData;
  labels: { before: string; after: string; handle: string };
  className?: string;
}

const STEP = 5;

/**
 * Drag, click or use arrow keys to compare. The handle is a real slider (role="slider"),
 * and in right-to-left pages "before" sits on the right, so the arrows still feel natural.
 */
export function BeforeAfter({ before, after, labels, className }: BeforeAfterProps) {
  const [value, setValue] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const labelId = useId();

  const setFromPointer = useCallback((clientX: number) => {
    const el = frame.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    const ratio = (clientX - rect.left) / rect.width;
    const pct = Math.round(Math.min(1, Math.max(0, rtl ? 1 - ratio : ratio)) * 100);
    setValue(pct);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromPointer(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromPointer(e.clientX);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const keys: Record<string, number> = {
      ArrowLeft: rtl ? STEP : -STEP,
      ArrowRight: rtl ? -STEP : STEP,
      ArrowDown: -STEP,
      ArrowUp: STEP,
      PageDown: -20,
      PageUp: 20,
    };
    if (e.key === "Home") return (e.preventDefault(), setValue(0));
    if (e.key === "End") return (e.preventDefault(), setValue(100));
    const delta = keys[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    setValue((v) => Math.min(100, Math.max(0, v + delta)));
  };

  return (
    <div
      ref={frame}
      className={clsx(styles.beforeAfter, className)}
      data-cursor-drag=""
      style={{ "--split": `${value}%` } as React.CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
    >
      <div className={styles.beforeAfterLayer}>
        <Media media={after} sizes="(min-width: 1024px) 40vw, 92vw" fill />
        <span className={clsx(styles.beforeAfterTag, styles.beforeAfterTagEnd)}>
          {labels.after}
        </span>
      </div>
      <div className={clsx(styles.beforeAfterLayer, styles.beforeAfterBefore)}>
        <Media media={before} sizes="(min-width: 1024px) 40vw, 92vw" fill />
        <span className={clsx(styles.beforeAfterTag, styles.beforeAfterTagStart)}>
          {labels.before}
        </span>
      </div>
      <span className={styles.beforeAfterDivider} aria-hidden="true" />
      <div
        className={styles.beforeAfterHandle}
        role="slider"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${labels.before} ${value}% · ${labels.after} ${100 - value}%`}
        onKeyDown={onKeyDown}
      >
        <Icon icon={ChevronsLeftRight} size="md" />
        <span id={labelId} className={styles.beforeAfterHandleLabel}>
          {labels.handle}
        </span>
      </div>
    </div>
  );
}
