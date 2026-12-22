"use client";

import { useState, useSyncExternalStore } from "react";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";
import { addDays, minutesOf, toClinicDate } from "@/lib/utils/dates";
import { Link } from "@/lib/i18n/navigation";
import { useAdminData } from "@/lib/admin/client";
import {
  gridBounds,
  rangeDays,
  weekStart,
  type AgendaClosure,
  type WeeklyHours,
} from "@/lib/admin/agenda";
import { clinicDay, clinicTime, dayLabel } from "@/lib/admin/format";
import { Icon } from "@/components/ui/Icon/Icon";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { AgendaGrid, type AgendaPerson } from "../AgendaGrid/AgendaGrid";
import { useShell } from "../AdminShell/shell-context";
import { EmptyState } from "../EmptyState/EmptyState";
import { MoveDialog } from "../MoveDialog/MoveDialog";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import { StatusChip } from "../StatusChip/StatusChip";
import styles from "./AgendaBoard.module.scss";

interface AgendaData {
  from: string;
  to: string;
  hours: WeeklyHours;
  closures: AgendaClosure[];
  practitioners: AgendaPerson[];
  appointments: AppointmentRow[];
  stats: { visits: number; noShows: number; freeTimes: number };
}

export type View = "week" | "day";

/** Agenda: week (Mon–Sat) or day, per dentist. State lives in the URL so back/refresh keep it. */
export interface AgendaBoardProps {
  /** From the URL on the server, so the first render matches (no hydration mismatch). */
  initial: { view: View | null; date: string | null; who: string };
}

const PHONE = "(max-width: 767px)";
function subscribePhone(onChange: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const readPhone = () => window.matchMedia(PHONE).matches;

export function AgendaBoard({ initial }: AgendaBoardProps) {
  const t = useTranslations("admin.agenda");
  const tS = useTranslations("admin.status");
  const locale = useLocale() as Locale;
  const { user, openBooking, version, changed } = useShell();
  const [state, setState] = useState(() => ({
    view: initial.view,
    date: initial.date ?? toClinicDate(new Date()),
    who: initial.who,
  }));
  const [selected, setSelected] = useState<AppointmentRow | null>(null);
  const [moving, setMoving] = useState<{
    visit: AppointmentRow;
    target?: { date: string; time: string };
  } | null>(null);

  // Phones open on one day: a week of six columns is unreadable at 390px. Only when the
  // address doesn't ask for a view; the server (no screen) renders the week.
  const isPhone = useSyncExternalStore(subscribePhone, readPhone, () => false);
  const view: View = state.view ?? (isPhone ? "day" : "week");

  const from = view === "week" ? weekStart(state.date) : state.date;
  const to = view === "week" ? addDays(from, 5) : state.date;
  // Practitioners only ever see their own column; the API enforces the same.
  const own = user.role === "practitioner" ? (user.practitionerId ?? null) : null;
  const who = own ?? state.who;
  const agenda = useAdminData<AgendaData>(
    `/admin/agenda?from=${from}&to=${to}&practitionerId=${who}&v=${version}`,
  );
  const d = agenda.data;

  function update(next: Partial<typeof state>) {
    const merged = { ...state, view, ...next };
    setState(merged);
    const q = new URLSearchParams({
      view: merged.view ?? view,
      date: merged.date,
      who: merged.who,
    });
    window.history.replaceState(null, "", `${window.location.pathname}?${q}`);
  }

  const step = view === "week" ? 7 : 1;
  const today = toClinicDate(new Date());
  const now = new Date();
  const nowMinutes = minutesOf(clinicTime(now.toISOString()));
  const allPeople = d?.practitioners ?? [];
  const people = allPeople.filter((p) => who === "both" || p.id === who);
  const colourOf = (id: string) =>
    Math.max(
      0,
      allPeople.findIndex((p) => p.id === id),
    );
  const days = rangeDays(from, to);
  const bounds = d ? gridBounds(d.hours, days) : { start: 540, end: 1140 };
  const current = selected ? (d?.appointments.find((a) => a.id === selected.id) ?? selected) : null;
  const eyebrow =
    view === "week"
      ? t("weekOf", { from: Number(from.slice(8)), to: dayLabel(to, locale, "full") })
      : dayLabel(state.date, locale, "long");

  return (
    <div className={styles.agendaBoard}>
      <ScreenHeader
        eyebrow={eyebrow}
        title={t("title")}
        word="."
        aside={
          <div className={styles.agendaBoardControls}>
            <div className={styles.agendaBoardNav}>
              <button
                type="button"
                className={styles.agendaBoardRound}
                onClick={() => update({ date: addDays(state.date, -step) })}
                aria-label={view === "week" ? t("prevWeek") : t("prevDay")}
              >
                <Icon icon={ChevronLeft} size="sm" className={styles.agendaBoardChevron} />
              </button>
              <button
                type="button"
                className={styles.agendaBoardToday}
                onClick={() => update({ date: today })}
              >
                {t("today")}
              </button>
              <button
                type="button"
                className={styles.agendaBoardRound}
                onClick={() => update({ date: addDays(state.date, step) })}
                aria-label={view === "week" ? t("nextWeek") : t("nextDay")}
              >
                <Icon icon={ChevronRight} size="sm" className={styles.agendaBoardChevron} />
              </button>
            </div>
            <div className={styles.agendaBoardSegment} role="group" aria-label={t("viewLabel")}>
              {(["week", "day"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  className={clsx(
                    styles.agendaBoardOption,
                    view === v && styles.agendaBoardOptionIsOn,
                  )}
                  onClick={() => update({ view: v })}
                >
                  {t(v)}
                </button>
              ))}
            </div>
            {user.role !== "practitioner" ? (
              <div className={styles.agendaBoardSegment} role="group" aria-label={t("whoLabel")}>
                {[{ id: "both", shortName: t("both") }, ...allPeople].map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={who === p.id}
                    className={clsx(
                      styles.agendaBoardOption,
                      who === p.id && styles.agendaBoardOptionIsOn,
                    )}
                    onClick={() => update({ who: p.id })}
                  >
                    {i > 0 ? (
                      <span
                        className={clsx(
                          styles.agendaBoardDot,
                          i === 2 && styles.agendaBoardDotIsSage,
                        )}
                        aria-hidden="true"
                      />
                    ) : null}
                    {p.shortName}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        }
      />
      <div className={styles.agendaBoardGrid}>
        <section
          className={styles.agendaBoardCalendar}
          aria-label={eyebrow}
          aria-busy={agenda.loading}
        >
          {!d && agenda.loading ? (
            <Skeleton shape="block" count={4} />
          ) : !d ? (
            <EmptyState title={t("errorTitle")} text={t("errorText")} />
          ) : (
            <div className={styles.agendaBoardScroll}>
              <AgendaGrid
                days={days}
                people={people}
                colourOf={colourOf}
                hours={d.hours}
                closures={d.closures}
                visits={d.appointments}
                bounds={bounds}
                today={today}
                nowMinutes={nowMinutes}
                dayView={view === "day"}
                selectedId={current?.id ?? null}
                onSelect={setSelected}
                onFreeClick={(slot) => openBooking(slot)}
                onDrop={(visit, target) => setMoving({ visit, target })}
              />
            </div>
          )}
          <ul className={styles.agendaBoardLegend}>
            <li className={styles.agendaBoardKey}>
              <span className={styles.agendaBoardSwatch} aria-hidden="true" />
              {allPeople[0]?.shortName}
            </li>
            <li className={styles.agendaBoardKey}>
              <span
                className={clsx(styles.agendaBoardSwatch, styles.agendaBoardSwatchIsSage)}
                aria-hidden="true"
              />
              {allPeople[1]?.shortName}
            </li>
            <li className={styles.agendaBoardKey}>
              <span
                className={clsx(styles.agendaBoardSwatch, styles.agendaBoardSwatchIsDashed)}
                aria-hidden="true"
              />
              {t("legendPending")}
            </li>
            <li className={styles.agendaBoardKey}>
              <span
                className={clsx(styles.agendaBoardSwatch, styles.agendaBoardSwatchIsHatched)}
                aria-hidden="true"
              />
              {t("legendClosed")}
            </li>
          </ul>
          <p className={styles.agendaBoardHint}>{t("hint")}</p>
        </section>
        <aside className={styles.agendaBoardAside}>
          <section className={styles.agendaBoardPanel} data-scheme="ink" aria-live="polite">
            {current ? (
              <>
                <StatusChip
                  status={current.status}
                  label={tS(current.status)}
                  className={styles.agendaBoardPanelChip}
                />
                <h2 className={styles.agendaBoardPanelName}>
                  {current.patient.childFirstName ?? current.patient.fullName}
                </h2>
                <p className={styles.agendaBoardPanelLine}>
                  {dayLabel(clinicDay(current.startsAt), locale, "short")} ·{" "}
                  {clinicTime(current.startsAt)} – {clinicTime(current.endsAt)}
                </p>
                <p className={styles.agendaBoardPanelLine}>
                  {current.serviceName} ·{" "}
                  {allPeople.find((p) => p.id === current.practitionerId)?.shortName}
                </p>
                <Link
                  href={`/admin/appointments/${current.id}`}
                  className={styles.agendaBoardPanelOpen}
                >
                  {t("open")}
                </Link>
                {current.status === "pending" || current.status === "confirmed" ? (
                  <>
                    <button
                      type="button"
                      className={styles.agendaBoardPanelMove}
                      onClick={() => setMoving({ visit: current })}
                    >
                      {t("move")}
                    </button>
                    <p className={styles.agendaBoardPanelHint}>{t("dragHint")}</p>
                  </>
                ) : null}
              </>
            ) : (
              <p className={styles.agendaBoardPanelLine}>{t("panelEmpty")}</p>
            )}
          </section>
          {d ? (
            <section
              className={styles.agendaBoardStats}
              data-scheme="sage"
              aria-labelledby="agenda-stats"
            >
              <h2 id="agenda-stats" className={styles.agendaBoardStatsTitle}>
                {view === "week" ? t("thisWeek") : t("thisDay")}
              </h2>
              <dl className={styles.agendaBoardStatsList}>
                <div className={styles.agendaBoardStatsRow}>
                  <dt>{t("visits")}</dt>
                  <dd className={styles.agendaBoardStatsValue}>{d.stats.visits}</dd>
                </div>
                <div className={styles.agendaBoardStatsRow}>
                  <dt>{t("noShows")}</dt>
                  <dd className={styles.agendaBoardStatsValue}>{d.stats.noShows}</dd>
                </div>
                <div className={styles.agendaBoardStatsRow}>
                  <dt>{t("freeLeft")}</dt>
                  <dd className={styles.agendaBoardStatsValue}>{d.stats.freeTimes}</dd>
                </div>
              </dl>
            </section>
          ) : null}
        </aside>
      </div>
      {moving ? (
        <MoveDialog
          visit={moving.visit}
          {...(moving.target ? { target: moving.target } : {})}
          onClose={() => setMoving(null)}
          onDone={changed}
        />
      ) : null}
    </div>
  );
}
