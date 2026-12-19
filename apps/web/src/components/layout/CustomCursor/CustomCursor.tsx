"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { finePointer, motionReduced } from "@/lib/motion/prefers";
import styles from "./CustomCursor.module.scss";

const INTERACTIVE = "a, button, summary, label, [role='button'], [role='slider'], select";
const TEXT = "input, textarea, [contenteditable='true']";

/**
 * Desktop only: a small clay dot follows the pointer, grows into a soft ring over links and
 * buttons, and reads "Drag" over the before/after slider. Off on touch devices and with
 * reduced motion; over text fields the normal text cursor comes back.
 */
export function CustomCursor() {
  const t = useTranslations("common");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || motionReduced()) return;
    const root = document.documentElement;
    root.setAttribute("data-cursor", "");

    let x = -100;
    let y = -100;
    let frame = 0;
    const paint = () => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      const target = e.target as Element | null;
      const mode = target?.closest("[data-cursor-drag]")
        ? "drag"
        : target?.closest(TEXT)
          ? "text"
          : target?.closest(INTERACTIVE)
            ? "ring"
            : "dot";
      if (el.dataset.mode !== mode) el.dataset.mode = mode;
      el.dataset.visible = "";
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => delete el.dataset.visible;

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeAttribute("data-cursor");
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className={styles.customCursor} aria-hidden="true" data-mode="dot">
      <span className={styles.customCursorShape} />
      <span className={styles.customCursorLabel}>{t("drag")}</span>
    </div>
  );
}
