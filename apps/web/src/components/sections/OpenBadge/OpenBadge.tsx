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
export function OpenBadge({ hours, closedDates, className }: OpenBadgeProps) {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);
  const t = useTranslations("emergency");
  if (minute === null) return <span className={clsx(styles.openBadge, className)} />;
  const open = openStateAt({ hours, closedDates, now: new Date(minute * MINUTE) }).isOpenNow;
  return (
    <span className={clsx(styles.openBadge, open && styles.openBadgeIsOpen, className)}>
      <span className={styles.openBadgeDot} aria-hidden="true" />
      {open ? t("openNow") : t("closedNow")}
    </span>
  );
}
