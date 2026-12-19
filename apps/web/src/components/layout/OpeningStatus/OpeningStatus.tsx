"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { WeeklyHours } from "@/lib/data/schemas";
import { useMinuteClock } from "@/lib/motion/minute-clock";
import {
  describeOpeningStatus,
  getOpeningStatus,
  weeklySummary,
  type OpeningKind,
} from "@/lib/utils/opening-status";
import { intlLocale } from "@/lib/i18n/routing";
import styles from "./OpeningStatus.module.scss";

export interface OpeningStatusProps {
  hours: WeeklyHours;
  /** Whole-day clinic closures with their reason. */
  closures: readonly { date: string; reason: string }[];
  /** inline: plain text in a sentence (emergency bar). pill: capsule on coloured bands. */
  variant?: "inline" | "plain" | "pill";
  /** "Open now" / "Closed now" only, for small tiles. */
  compact?: boolean;
  /** Emergencies page: "Open now: call us · …" while open, the night advice line when closed. */
  emergency?: boolean;
  className?: string;
}

/**
 * The clinic's live status in plain words ("Closing soon · in 25 min"). Rendered in the
 * browser only, because a static page can't know the visitor's moment: until then it shows the
 * weekly hours line in the same box. The screen reader hears it only when the state changes.
 */
export function OpeningStatus({
  hours,
  closures,
  variant = "plain",
  compact = false,
  emergency = false,
  className,
}: OpeningStatusProps) {
  const now = useMinuteClock();
  const locale = useLocale();
  const t = useTranslations("opening");
  const te = useTranslations("emergency");
  const lang = intlLocale[locale as keyof typeof intlLocale] ?? locale;

  const status = now ? getOpeningStatus(now, { hours, closures }, lang) : null;
  const described = status
    ? describeOpeningStatus(status, (k, v) => t(k as never, v as never))
    : "";
  const text = !status
    ? weeklySummary(hours, lang)
    : compact
      ? status.tone === "closed"
        ? te("closedNow")
        : te("openNow")
      : emergency
        ? status.tone === "closed"
          ? t("closedNight")
          : `${t("callNow")} · ${described}`
        : described;

  // Announce state changes, not the minute-by-minute countdown.
  const lastKind = useRef<OpeningKind | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const kind = status?.kind ?? null;
  useEffect(() => {
    if (!kind) return;
    if (lastKind.current && lastKind.current !== kind) setAnnouncement(text);
    lastKind.current = kind;
    // Only the state matters here; the text follows it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  return (
    <span
      className={clsx(
        styles.openingStatus,
        variant === "inline" && styles.openingStatusInline,
        variant === "pill" && styles.openingStatusPill,
        status?.tone === "open" && styles.openingStatusIsOpen,
        status?.tone === "soon" && styles.openingStatusIsSoon,
        className,
      )}
      data-loop={status && status.tone !== "closed" ? "dot" : undefined}
    >
      {status ? <span className={styles.openingStatusDot} aria-hidden="true" /> : null}
      <span className={styles.openingStatusText}>{text}</span>
      <span className={styles.openingStatusLive} role="status" aria-live="polite">
        {announcement}
      </span>
    </span>
  );
}
