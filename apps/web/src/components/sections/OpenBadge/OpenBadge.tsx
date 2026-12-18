"use client";

import { useSyncExternalStore } from "react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import type { WeeklyHours } from "@/lib/data/schemas";
import { openStateAt } from "@/lib/data/opening";
import styles from "./OpenBadge.module.scss";

export interface OpenBadgeProps {
  hours: WeeklyHours;
  closedDates: readonly string[];
  /** Add " · until 19:00" while open (emergency hero). */
  showUntil?: boolean;
  /** pill: filled capsule on coloured bands. */
  variant?: "plain" | "pill";
  className?: string;
}

const MINUTE = 60_000;
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, MINUTE);
  return () => window.clearInterval(id);
}
const currentMinute = () => Math.floor(Date.now() / MINUTE);
const serverMinute = () => null;

/** "● Open now" / "● Closed now", from the real hours, live in the browser (pages are static). */
export function OpenBadge({
  hours,
  closedDates,
  showUntil = false,
  variant = "plain",
  className,
}: OpenBadgeProps) {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);
  const t = useTranslations("emergency");
  const base = clsx(styles.openBadge, variant === "pill" && styles.openBadgePill, className);
  if (minute === null) return <span className={base} />;
  const state = openStateAt({ hours, closedDates, now: new Date(minute * MINUTE) });
  const open = state.isOpenNow;
  return (
    <span className={clsx(base, open && styles.openBadgeIsOpen)}>
      <span className={styles.openBadgeDot} aria-hidden="true" />
      {open ? t("openNow") : t("closedNow")}
      {open && showUntil && state.closesAt ? ` · ${t("until", { time: state.closesAt })}` : null}
    </span>
  );
}
