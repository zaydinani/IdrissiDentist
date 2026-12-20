"use client";

import { ArrowRight, Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";
import { Link } from "@/lib/i18n/navigation";
import { useAdminData } from "@/lib/admin/client";
import { clinicTime, dayLabel, minutesBetween } from "@/lib/admin/format";
import type { Gap } from "@/lib/admin/slots";
import { Icon } from "@/components/ui/Icon/Icon";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { useShell } from "../AdminShell/shell-context";
import { EmptyState } from "../EmptyState/EmptyState";
import { Notice } from "../Notice/Notice";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import { StatTile } from "../StatTile/StatTile";
import { VisitRow } from "../VisitRow/VisitRow";
import styles from "./TodayBoard.module.scss";

export interface TodayData {
  date: string;
  now: string;
  counts: { visits: number; toCome: number; waiting: number; cancelled: number };
  visits: AppointmentRow[];
  gaps: Gap[];
  nextUp: { visit: AppointmentRow; reminder: { channel: string; locale: string } | null } | null;
  needs: {
    pending: number;
    messages: number;
    dataRequests: number;
    nextDataRequestDue: string | null;
  };
  team: {
    id: string;
    name: string;
    dentist: boolean;
    works: boolean;
    from: string | null;
    to: string | null;
    back: string | null;
  }[];
}

function greetingKey(time: string) {
  const h = Number(time.slice(0, 2));
  return h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
}

function callName(name: string) {
  return name.startsWith("Dr.") ? `Dr. ${name.split(" ").at(-1)}` : (name.split(" ")[0] ?? name);
}

function leftLabel(minutes: number) {
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
}

/** Today: counts, the day's visits with one-tap status changes, and what needs the desk. Polls every minute. */
export function TodayBoard() {
  const t = useTranslations("admin.today");
  const locale = useLocale() as Locale;
  const { user, openBooking, version, changed } = useShell();
  const today = useAdminData<TodayData>(`/admin/today?v=${version}`, { pollMs: 60_000 });
  const d = today.data;

  if (today.loading && !d) return <TodaySkeleton />;
  if (!d) return <EmptyState title={t("errorTitle")} text={t("errorText")} />;

  const nowTime = clinicTime(d.now);
  const inToday = d.team.filter((p) => p.dentist && p.works && p.from);
  const futureGaps = d.gaps.filter((g) => new Date(g.endsAt) > new Date(d.now));
  const rows = [
    ...d.visits.map((v) => ({ at: v.startsAt, kind: "visit" as const, visit: v })),
    ...futureGaps.map((g) => ({ at: g.startsAt, kind: "gap" as const, gap: g })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const firstGap = futureGaps[0];
  const next = d.nextUp?.visit;
  const minutesToNext = next
    ? Math.max(
        0,
        Math.round((new Date(next.startsAt).getTime() - new Date(d.now).getTime()) / 60_000),
      )
    : 0;

  return (
    <div className={styles.todayBoard}>
      <ScreenHeader
        eyebrow={dayLabel(d.date, locale, "long")}
        title={`${t(`greeting.${greetingKey(nowTime)}`)} `}
        word={`${callName(user.name)}.`}
        aside={
          <p className={styles.todayBoardNow}>
            {t("nowLine", {
              time: nowTime,
              who: inToday.length
                ? t("inToday", { name: inToday.map((p) => p.name).join(" & ") })
                : t("nobodyIn"),
            })}
          </p>
        }
      />
      <div className={styles.todayBoardStats}>
        <StatTile value={d.counts.visits} label={t("statVisits")} />
        <StatTile value={d.counts.toCome} label={t("statToCome")} tone="sage" />
        <StatTile value={d.counts.waiting} label={t("statWaiting")} tone="clay" />
        <StatTile value={d.counts.cancelled} label={t("statCancelled")} tone="sand" />
      </div>
      <div className={styles.todayBoardGrid}>
        <section className={styles.todayBoardVisits} aria-labelledby="today-visits">
          <header className={styles.todayBoardVisitsHead}>
            <h2 id="today-visits" className={styles.todayBoardTitle}>
              {t("visitsTitle")}
            </h2>
            <p className={styles.todayBoardMeta}>
              {user.role === "practitioner" ? user.name : t("allDentists")}
            </p>
          </header>
          {rows.length === 0 ? (
            <EmptyState compact title={t("emptyTitle")} text={t("emptyText")} />
          ) : (
            <ol className={styles.todayBoardList}>
              {rows.map((row, i) =>
                row.kind === "visit" ? (
                  <VisitRow
                    key={row.visit.id}
                    kind="visit"
                    visit={row.visit}
                    onChanged={changed}
                    index={i}
                  />
                ) : (
                  <VisitRow
                    key={`gap-${row.gap.practitionerId}-${row.gap.startsAt}`}
                    kind="gap"
                    startsAt={row.gap.startsAt}
                    endsAt={row.gap.endsAt}
                    index={i}
                    onAdd={() =>
                      openBooking({
                        date: d.date,
                        time: clinicTime(row.gap.startsAt),
                        practitionerId: row.gap.practitionerId,
                      })
                    }
                  />
                ),
              )}
            </ol>
          )}
        </section>
        <aside className={styles.todayBoardAside}>
          <section className={styles.todayBoardNext} data-scheme="ink" aria-labelledby="today-next">
            {next ? (
              <>
                <p id="today-next" className={styles.todayBoardEyebrow}>
                  {minutesToNext > 0
                    ? t("nextUp", { left: leftLabel(minutesToNext) })
                    : t("nextUpNow")}
                </p>
                <Link href={`/admin/appointments/${next.id}`} className={styles.todayBoardNextName}>
                  {next.patient.childFirstName ?? next.patient.fullName}
                </Link>
                <p className={styles.todayBoardNextLine}>
                  {t("nextLine", {
                    time: clinicTime(next.startsAt),
                    service: next.serviceName,
                    duration: `${minutesBetween(next.startsAt, next.endsAt)} min`,
                  })}
                </p>
                <p className={styles.todayBoardNextReminder}>
                  {d.nextUp?.reminder ? (
                    <>
                      <Icon icon={Check} size="sm" />
                      {t("reminderSent", {
                        channel: t(`channels.${d.nextUp.reminder.channel as "whatsapp"}`),
                        language: t(`languages.${d.nextUp.reminder.locale as "fr"}`),
                      })}
                    </>
                  ) : (
                    t("noReminder")
                  )}
                </p>
              </>
            ) : (
              <p id="today-next" className={styles.todayBoardNextLine}>
                {t("nothingNext")}
              </p>
            )}
            <SmileLine variant="art" className={styles.todayBoardNextSmile} />
          </section>
          <section className={styles.todayBoardCard} aria-labelledby="today-needs">
            <h2 id="today-needs" className={styles.todayBoardEyebrow}>
              {t("needsYou")}
            </h2>
            <ul className={styles.todayBoardNeeds}>
              {d.needs.pending ? (
                <NeedLink href="/admin/appointments?status=pending">
                  {t("needsPending", { count: d.needs.pending })}
                </NeedLink>
              ) : null}
              {d.needs.messages ? (
                <NeedLink href="/admin/messages">
                  {t("needsMessages", { count: d.needs.messages })}
                </NeedLink>
              ) : null}
              {d.needs.dataRequests && d.needs.nextDataRequestDue ? (
                <NeedLink href="/admin/data-requests">
                  {t("needsRequests", {
                    count: d.needs.dataRequests,
                    date: dayLabel(d.needs.nextDataRequestDue.slice(0, 10), locale, "short"),
                  })}
                </NeedLink>
              ) : null}
              {!d.needs.pending && !d.needs.messages && !d.needs.dataRequests ? (
                <li className={styles.todayBoardNeedsEmpty}>{t("needsNothing")}</li>
              ) : null}
            </ul>
          </section>
          <section
            className={styles.todayBoardTeam}
            data-scheme="sage"
            aria-labelledby="today-team"
          >
            <h2 id="today-team" className={styles.todayBoardEyebrow}>
              {t("teamToday")}
            </h2>
            <dl className={styles.todayBoardTeamList}>
              {d.team
                .filter((p) => p.works || p.back)
                .map((p) => (
                  <div
                    key={p.id}
                    className={p.works ? styles.todayBoardTeamRow : styles.todayBoardTeamRowIsOff}
                  >
                    <dt className={styles.todayBoardTeamName}>{p.name}</dt>
                    <dd className={styles.todayBoardTeamTime}>
                      {p.works && p.from && p.to
                        ? `${p.from}–${p.to}`
                        : p.back
                          ? t("back", { day: dayLabel(p.back, locale, "weekday") })
                          : t("off")}
                    </dd>
                  </div>
                ))}
            </dl>
          </section>
          <Notice tone="calm">
            {firstGap
              ? t.rich("emergency", {
                  b: (c) => <strong>{c}</strong>,
                  time: clinicTime(firstGap.startsAt),
                })
              : t.rich("emergencyNone", { b: (c) => <strong>{c}</strong> })}
          </Notice>
          <p className={styles.todayBoardUpdated}>{t("updated", { time: nowTime })}</p>
        </aside>
      </div>
    </div>
  );
}

function NeedLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className={styles.todayBoardNeed}>
        <span>{children}</span>
        <Icon icon={ArrowRight} size="sm" className={styles.todayBoardArrow} />
      </Link>
    </li>
  );
}

function TodaySkeleton() {
  return (
    <div className={styles.todayBoard} aria-busy="true">
      <Skeleton shape="title" />
      <div className={styles.todayBoardStats}>
        <Skeleton shape="block" count={4} />
      </div>
      <Skeleton shape="block" count={3} />
    </div>
  );
}
