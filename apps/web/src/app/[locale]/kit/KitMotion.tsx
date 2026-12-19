"use client";

import { useState, useSyncExternalStore } from "react";
import { REDUCE_MOTION_SESSION_KEY } from "@/lib/security/storage-keys";
import { Button } from "@/components/ui/Button/Button";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import styles from "./page.module.scss";

const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-reduce-motion"],
  });
  return () => mo.disconnect();
};
const reducedNow = () => document.documentElement.hasAttribute("data-reduce-motion");

/**
 * Test switch for the motion system: sets <html data-reduce-motion> (kept for the session by
 * the head script), which the global styles treat like the reduced-motion system setting.
 * "Replay" re-runs the reveals in the motion demo below.
 */
export function KitMotionControls({
  targetId,
  labels,
}: {
  targetId: string;
  /** Passed from the server: the kit namespace is not shipped to client components. */
  labels: { reduce: string; reduceHint: string; replay: string };
}) {
  const reduced = useSyncExternalStore(subscribe, reducedNow, () => false);
  const [, setRun] = useState(0);

  const toggle = (on: boolean) => {
    document.documentElement.toggleAttribute("data-reduce-motion", on);
    try {
      if (on) sessionStorage.setItem(REDUCE_MOTION_SESSION_KEY, "1");
      else sessionStorage.removeItem(REDUCE_MOTION_SESSION_KEY);
    } catch {
      // Private mode: the switch still works for this page view.
    }
    // MotionRoot reads the setting once; a reload applies it to every helper.
    window.location.reload();
  };

  const replay = () => {
    const root = document.getElementById(targetId);
    root?.querySelectorAll("[data-inview]").forEach((el) => {
      el.removeAttribute("data-inview");
      (el as HTMLElement).style.removeProperty("--reveal-stagger");
      // Force a style flush so the animation starts again from its first frame.
      void (el as HTMLElement).offsetWidth;
      el.setAttribute("data-inview", "true");
    });
    root?.querySelectorAll<HTMLElement>("[data-counted]").forEach((el) => {
      delete el.dataset.counted;
    });
    setRun((n) => n + 1);
  };

  return (
    <div className={styles.kitRow}>
      <Toggle
        label={labels.reduce}
        hint={labels.reduceHint}
        checked={reduced}
        onChange={(e) => toggle(e.currentTarget.checked)}
      />
      <Button variant="secondary" onClick={replay} disabled={reduced}>
        {labels.replay}
      </Button>
    </div>
  );
}
