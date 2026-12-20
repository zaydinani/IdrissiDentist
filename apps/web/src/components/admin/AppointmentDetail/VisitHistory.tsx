"use client";

import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { dateTimeLabel } from "@/lib/admin/format";
import styles from "./AppointmentDetail.module.scss";
import list from "./VisitHistory.module.scss";

export interface VisitEvent {
  id: string;
  at: string;
  kind: string;
  data: Record<string, unknown> | null;
  actor: string;
}

const KNOWN = [
  "booked",
  "confirmed",
  "arrived",
  "done",
  "no_show",
  "cancelled",
  "moved",
  "reminder",
  "note",
] as const;
type Known = (typeof KNOWN)[number];

const dotClass: Partial<Record<Known, string | undefined>> = {
  confirmed: list.visitHistoryDotIsSage,
  done: list.visitHistoryDotIsSage,
  moved: list.visitHistoryDotIsClay,
  arrived: list.visitHistoryDotIsClay,
  cancelled: list.visitHistoryDotIsInk,
  no_show: list.visitHistoryDotIsInk,
};

/** The visit's own history (newest first). Every line also appears in Activity. */
export function VisitHistory({
  events,
  serviceName,
}: {
  events: VisitEvent[];
  serviceName: string;
}) {
  const t = useTranslations("admin.history");
  const tL = useTranslations("admin.today.languages");
  const tCh = useTranslations("admin.today.channels");
  const locale = useLocale() as Locale;

  function text(e: VisitEvent): string {
    const data = e.data ?? {};
    const kind = (KNOWN as readonly string[]).includes(e.kind) ? (e.kind as Known) : null;
    switch (kind) {
      case "booked":
        return t(data.source === "phone" ? "bookedPhone" : "bookedOnline", {
          service: serviceName,
        });
      case "moved": {
        const from = typeof data.from === "string" ? dateTimeLabel(data.from, locale) : "";
        const to = typeof data.to === "string" ? dateTimeLabel(data.to, locale) : "";
        return t(data.byPatient ? "movedByPatient" : "moved", { from, to });
      }
      case "cancelled":
        return typeof data.reason === "string" && data.reason
          ? t("cancelledWhy", { reason: data.reason })
          : t("cancelled");
      case "reminder":
        return t("reminder", {
          channel: tCh(String(data.channel ?? "whatsapp") as "whatsapp"),
          language: tL(String(data.locale ?? "fr") as "fr"),
        });
      case null:
        return e.kind;
      default:
        return t(kind);
    }
  }

  function actor(label: string) {
    const known: Record<string, string> = {
      system: t("bySystem"),
      website: t("byWebsite"),
      patient: t("byPatient"),
    };
    return known[label.toLowerCase()] ?? label;
  }

  return (
    <section className={styles.detailCard} aria-labelledby="detail-history">
      <h2 id="detail-history" className={styles.detailTitle}>
        {t("title")}
      </h2>
      {events.length === 0 ? (
        <p className={styles.detailHint}>{t("empty")}</p>
      ) : (
        <ol className={list.visitHistory}>
          {events.map((e) => (
            <li key={e.id} className={list.visitHistoryEvent}>
              <time className={list.visitHistoryEventTime} dateTime={e.at}>
                {dateTimeLabel(e.at, locale)}
              </time>
              <span
                className={clsx(list.visitHistoryDot, dotClass[e.kind as Known])}
                aria-hidden="true"
              />
              <span className={list.visitHistoryEventText}>{text(e)}</span>
              <span className={list.visitHistoryEventActor}>{actor(e.actor)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
