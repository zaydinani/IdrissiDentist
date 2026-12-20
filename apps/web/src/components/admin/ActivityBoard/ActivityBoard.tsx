"use client";

import { useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import type { ActivityCategory } from "@template-dental/shared/schemas/admin";
import { addDays, toClinicDate } from "@/lib/utils/dates";
import { api, useAdminData } from "@/lib/admin/client";
import { clinicDay, clinicTime, dateTimeLabel, dayLabel } from "@/lib/admin/format";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import styles from "./ActivityBoard.module.scss";

interface Entry {
  id: string;
  at: string;
  actor: string;
  actorRole: "owner" | "practitioner" | "reception" | null;
  action: string;
  category: ActivityCategory;
  target: string | null;
  data: Record<string, unknown> | null;
  device: string | null;
  ip: string | null;
}
interface Page {
  total: number;
  page: number;
  pageSize: number;
  items: Entry[];
}

const FILTERS = ["all", "visits", "signin", "messages", "privacy", "settings"] as const;
/** Lines the dashboard knows how to word; anything else falls back to the raw action name. */
const KNOWN = new Set([
  "booking.online",
  "booking.phone",
  "visit.confirmed",
  "visit.arrived",
  "visit.done",
  "visit.no_show",
  "visit.cancelled",
  "visit.moved",
  "visit.movedByPatient",
  "signin.ok",
  "signin.backupCode",
  "signin.trusted",
  "signin.failed",
  "signin.locked",
  "signin.badCode",
  "signin.twoStepSetup",
  "signout",
  "message.received",
  "message.done",
  "message.reopened",
  "privacy.received",
  "privacy.new",
  "privacy.in_progress",
  "privacy.done",
  "privacy.exported",
  "privacy.deleted",
  "schedule.hours",
  "schedule.days",
  "schedule.blocked",
  "schedule.unblocked",
  "services.updated",
  "settings.updated",
  "team.invited",
  "team.reset2fa",
  "team.deactivated",
  "team.reactivated",
  "team.passwordSet",
  "export.activity",
  "export.appointments",
  "jobs.messagesRemoved",
  "jobs.retention",
  "jobs.auditPurged",
]);

const avatarClass = {
  owner: styles.activityAvatarIsOwner,
  practitioner: styles.activityAvatarIsPractitioner,
  reception: styles.activityAvatarIsReception,
  website: styles.activityAvatarIsWebsite,
  unknown: styles.activityAvatarIsUnknown,
};

/** Read-only audit log: grouped by day, filtered by kind, exportable. */
export function ActivityBoard({ initialCategory }: { initialCategory: ActivityCategory | null }) {
  const t = useTranslations("admin.activity");
  const tC = useTranslations("admin.common");
  const locale = useLocale() as Locale;
  const [category, setCategory] = useState<ActivityCategory | null>(initialCategory);
  const query = category ? `category=${category}&` : "";
  const first = useAdminData<Page>(`/admin/activity?${query}page=1`);
  const [older, setOlder] = useState<{ page: number; items: Entry[] }>({ page: 1, items: [] });
  const [loadingMore, setLoadingMore] = useState(false);
  const items = [...(first.data?.items ?? []), ...older.items];
  const total = first.data?.total ?? 0;

  function pick(next: ActivityCategory | null) {
    setCategory(next);
    setOlder({ page: 1, items: [] });
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${next ? `?category=${next}` : ""}`,
    );
  }

  async function loadMore() {
    setLoadingMore(true);
    const res = await api<Page>(`/admin/activity?${query}page=${older.page + 1}`);
    setLoadingMore(false);
    if (res.ok && res.data)
      setOlder({ page: older.page + 1, items: [...older.items, ...res.data.items] });
  }

  function actorName(e: Entry) {
    if (e.actor === "website") return t("actor.website");
    if (e.actor === "unknown") return t("actor.unknown");
    if (e.actor === "system") return t("actor.system");
    const parts = e.actor.split(" ");
    return /^Dr\.?$/.test(parts[0] ?? "") ? `${parts[0]} ${parts.at(-1)}` : (parts[0] ?? e.actor);
  }

  // Keys come from API data (action, role, period), so they are checked at run time with t.has.
  const loose = (key: string, params?: Record<string, string | number>) =>
    t.has(key as never)
      ? (t as unknown as (k: string, p?: typeof params) => string)(key, params)
      : "";

  function line(e: Entry) {
    const d = e.data ?? {};
    const str = (k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");
    const when = (k: string) => (str(k) ? dateTimeLabel(str(k), locale) : "");
    const params = {
      patient: str("patient") || str("from") || str("name"),
      when: when("startsAt") || when("to"),
      reason: str("reason"),
      ref: e.target ?? "",
      target: e.target ?? "",
      role: loose(`role.${str("role")}`),
      date: str("date") ? dayLabel(str("date"), locale, "short") : "",
      period: loose(`period.${str("period")}`),
      count:
        typeof d.count === "number"
          ? d.count
          : typeof d.rows === "number"
            ? d.rows
            : typeof d.attempts === "number"
              ? d.attempts
              : 0,
      minutes: typeof d.minutes === "number" ? d.minutes : 0,
      changed: Array.isArray(d.changed) ? d.changed.length : 0,
    };
    return (KNOWN.has(e.action) && loose(`line.${e.action.replace(".", "_")}`, params)) || e.action;
  }

  function tag(e: Entry) {
    if (e.action.startsWith("team.")) return t("tag.team");
    return t(`tag.${e.category}`);
  }

  function heading(day: string) {
    const today = toClinicDate(new Date());
    const label = dayLabel(day, locale, "short");
    if (day === today) return t("todayOn", { date: label });
    if (day === addDays(today, -1)) return t("yesterdayOn", { date: label });
    return label;
  }

  const groups: { day: string; entries: Entry[] }[] = [];
  for (const e of items) {
    const day = clinicDay(e.at);
    const last = groups.at(-1);
    if (last?.day === day) last.entries.push(e);
    else groups.push({ day, entries: [e] });
  }

  return (
    <div className={styles.activity}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={
          <a
            className={styles.activityExport}
            href={`/api/admin/activity/export.csv${category ? `?category=${category}` : ""}`}
            download
          >
            {t("export")}
          </a>
        }
      />
      <div className={styles.activityFilters} role="group" aria-label={t("filterLabel")}>
        {FILTERS.map((f) => {
          const on = (category ?? "all") === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              className={clsx(styles.activityFilter, on && styles.activityFilterIsOn)}
              onClick={() => pick(f === "all" ? null : f)}
            >
              {t(`filter.${f}`)}
            </button>
          );
        })}
      </div>
      <div className={styles.activityCard}>
        {!first.data && first.loading ? (
          <div aria-busy="true">
            <Skeleton shape="block" count={5} />
          </div>
        ) : !first.data ? (
          <EmptyState title={tC("errorTitle")} text={tC("errorBody")} />
        ) : items.length === 0 ? (
          <EmptyState title={t("emptyTitle")} text={t("emptyText")} compact />
        ) : (
          groups.map((g) => (
            <section key={g.day} className={styles.activityDay} aria-labelledby={`day-${g.day}`}>
              <h2 id={`day-${g.day}`} className={styles.activityDayTitle}>
                {heading(g.day)}
              </h2>
              <ol className={styles.activityList}>
                {g.entries.map((e) => (
                  <li key={e.id} className={styles.activityRow}>
                    <time className={styles.activityTime} dateTime={e.at}>
                      {clinicTime(e.at)}
                    </time>
                    <span
                      className={clsx(
                        styles.activityAvatar,
                        avatarClass[e.actorRole ?? (e.actor === "website" ? "website" : "unknown")],
                      )}
                      aria-hidden="true"
                    >
                      {e.actor === "unknown"
                        ? "?"
                        : (e.actor === "website" ? actorName(e) : e.actor)
                            .replace(/^Dr\.?\s+/, "")
                            .charAt(0)
                            .toUpperCase()}
                    </span>
                    <p className={styles.activityText}>
                      <strong>{actorName(e)}</strong> {line(e)}
                    </p>
                    <span
                      className={clsx(
                        styles.activityTag,
                        e.action.startsWith("signin.") &&
                          e.action !== "signin.ok" &&
                          e.action !== "signin.twoStepSetup" &&
                          styles.activityTagIsAlert,
                      )}
                    >
                      {tag(e)}
                    </span>
                    <span className={styles.activityDevice}>
                      {e.actor === "unknown" ? e.ip : e.device}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ))
        )}
        {items.length > 0 && items.length < total ? (
          <button
            type="button"
            className={styles.activityMore}
            disabled={loadingMore}
            onClick={() => void loadMore()}
          >
            {t("more", { shown: items.length, total })}
          </button>
        ) : null}
      </div>
      <p className={styles.activityNote}>{t("note")}</p>
    </div>
  );
}
