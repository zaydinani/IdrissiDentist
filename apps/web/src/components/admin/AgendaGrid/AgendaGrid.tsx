"use client";

import { useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";
import { clockOf, minutesOf } from "@/lib/utils/dates";
import {
  closedSegments,
  isOpenAt,
  personalSegments,
  snap,
  type AgendaClosure,
  type Segment,
  type WeeklyHours,
} from "@/lib/admin/agenda";
import { clinicDay, clinicTime, dayLabel, minutesBetween } from "@/lib/admin/format";
import styles from "./AgendaGrid.module.scss";

export interface AgendaPerson {
  id: string;
  name: string;
  shortName: string;
  workDays: number[];
}

export interface AgendaGridProps {
  days: string[];
  people: AgendaPerson[];
  /** Index of each dentist in the clinic list: picks the stripe colour (clay, sage). */
  colourOf: (practitionerId: string) => number;
  hours: WeeklyHours;
  closures: AgendaClosure[];
  visits: AppointmentRow[];
  bounds: { start: number; end: number };
  today: string;
  nowMinutes: number;
  /** Day view: one column per dentist, with their name in the head. */
  dayView: boolean;
  selectedId: string | null;
  onSelect: (visit: AppointmentRow) => void;
  onFreeClick: (slot: { date: string; time: string; practitionerId: string }) => void;
  onDrop: (visit: AppointmentRow, target: { date: string; time: string }) => void;
}

interface Drag {
  visit: AppointmentRow;
  startY: number;
  pointerId: number;
  dx: number;
  dy: number;
  target: { date: string; time: string } | null;
  /** True once the pointer travelled far enough to count as a drag, not a click. */
  moved: boolean;
}

const PX_PER_MIN = 1.3;

const statusClass: Record<AppointmentRow["status"], string | undefined> = {
  pending: styles.agendaGridVisitIsPending,
  confirmed: undefined,
  active: styles.agendaGridVisitIsActive,
  completed: styles.agendaGridVisitIsDone,
  cancelled: styles.agendaGridVisitIsCancelled,
  no_show: styles.agendaGridVisitIsCancelled,
};
const WEEKDAY = (d: string) => new Date(`${d}T12:00:00Z`).getUTCDay();

/** The time grid: one column per day (week) or per dentist (day), lanes per dentist inside. */
export function AgendaGrid(props: AgendaGridProps) {
  const t = useTranslations("admin.agenda");
  const tS = useTranslations("admin.status");
  const locale = useLocale() as Locale;
  const { days, people, bounds, visits } = props;
  const [drag, setDrag] = useState<Drag | null>(null);
  const span = bounds.end - bounds.start;
  const clinicWide = props.closures.filter((c) => !c.practitionerId);
  const hoursList = Array.from({ length: span / 60 + 1 }, (_, i) => bounds.start + i * 60);

  const columns = props.dayView
    ? people.map((p) => ({ key: p.id, date: days[0] ?? props.today, lanes: [p] }))
    : days.map((d) => ({
        key: d,
        date: d,
        lanes: people.filter((p) => p.workDays.includes(WEEKDAY(d))),
      }));

  function laneFromPoint(x: number, y: number) {
    const el = document
      .elementsFromPoint(x, y)
      .find((n) => n instanceof HTMLElement && n.dataset.lane) as HTMLElement | undefined;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      date: el.dataset.date ?? "",
      practitionerId: el.dataset.lane ?? "",
      minutes: bounds.start + (y - rect.top) / PX_PER_MIN,
      el,
    };
  }

  function onLaneClick(
    event: React.MouseEvent<HTMLDivElement>,
    date: string,
    practitionerId: string,
    segments: Segment[],
  ) {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const from = snap(bounds.start + (event.clientY - rect.top) / PX_PER_MIN);
    const past = date < props.today || (date === props.today && from < props.nowMinutes);
    if (past || !isOpenAt(segments, bounds, from, from + 15)) return;
    props.onFreeClick({ date, time: clockOf(from), practitionerId });
  }

  function onPointerDown(event: React.PointerEvent<HTMLButtonElement>, visit: AppointmentRow) {
    if (event.button !== 0 || !["pending", "confirmed"].includes(visit.status)) return;
    // Capture from the first press so the release always comes back to this block.
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      visit,
      startY: event.clientY,
      pointerId: event.pointerId,
      dx: event.clientX,
      dy: 0,
      target: null,
      moved: false,
    });
  }

  function onPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dy = event.clientY - drag.startY;
    const dx = event.clientX - drag.dx;
    if (!drag.moved && Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
    const lane = laneFromPoint(event.clientX, event.clientY);
    const start = minutesOf(clinicTime(drag.visit.startsAt));
    const target =
      lane && lane.practitionerId === drag.visit.practitionerId
        ? { date: lane.date, time: clockOf(snap(start + dy / PX_PER_MIN, 5)) }
        : null;
    setDrag({ ...drag, dy, target, moved: true });
  }

  function onPointerUp(visit: AppointmentRow) {
    const d = drag;
    setDrag(null);
    if (!d?.moved) {
      props.onSelect(visit);
      return;
    }
    if (
      d?.target &&
      (d.target.date !== clinicDay(visit.startsAt) || d.target.time !== clinicTime(visit.startsAt))
    )
      props.onDrop(visit, d.target);
  }

  return (
    <div
      className={styles.agendaGrid}
      style={{ "--cols": columns.length, "--span": span } as React.CSSProperties}
    >
      <div className={styles.agendaGridHeads} aria-hidden="true">
        <span />
        {columns.map((c) => {
          const isToday = c.date === props.today && !props.dayView;
          return (
            <div
              key={c.key}
              className={clsx(styles.agendaGridHead, isToday && styles.agendaGridHeadIsToday)}
            >
              {props.dayView ? (
                <span className={styles.agendaGridHeadName}>{c.lanes[0]?.name}</span>
              ) : (
                <>
                  <span className={styles.agendaGridHeadDay}>
                    {dayLabel(c.date, locale, "dow")}
                  </span>
                  <span className={styles.agendaGridHeadDate}>{Number(c.date.slice(8))}</span>
                  <span className={styles.agendaGridHeadWho}>
                    {isToday
                      ? t("today")
                      : c.lanes.length > 1
                        ? t("bothDentists")
                        : (c.lanes[0]?.shortName ?? t("closed"))}
                  </span>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.agendaGridBody}>
        <div className={styles.agendaGridAxis} aria-hidden="true">
          {hoursList.map((m) => (
            <span
              key={m}
              className={styles.agendaGridHour}
              style={{ "--at": m - bounds.start } as React.CSSProperties}
            >
              {clockOf(m)}
            </span>
          ))}
        </div>
        {columns.map((c) => (
          <div
            key={c.key}
            className={clsx(
              styles.agendaGridCol,
              c.date === props.today && !props.dayView && styles.agendaGridColIsToday,
            )}
          >
            {closedSegments(props.hours, clinicWide, c.date, null, bounds).map((s) => (
              <ClosedBlock key={`${s.kind}-${s.from}`} segment={s} start={bounds.start} />
            ))}
            {(c.lanes.length ? c.lanes : [null]).map((p) => {
              const segments = [
                ...closedSegments(props.hours, clinicWide, c.date, null, bounds),
                ...(p ? personalSegments(props.closures, c.date, p.id, bounds) : []),
              ];
              const laneVisits = p
                ? visits.filter(
                    (v) => v.practitionerId === p.id && clinicDay(v.startsAt) === c.date,
                  )
                : [];
              return (
                <div
                  key={p?.id ?? "none"}
                  className={styles.agendaGridLane}
                  data-lane={p?.id}
                  data-date={c.date}
                  onClick={p ? (e) => onLaneClick(e, c.date, p.id, segments) : undefined}
                  role="presentation"
                >
                  {p
                    ? personalSegments(props.closures, c.date, p.id, bounds).map((s) => (
                        <ClosedBlock key={`${s.kind}-${s.from}`} segment={s} start={bounds.start} />
                      ))
                    : null}
                  {laneVisits.map((v) => {
                    const top = minutesOf(clinicTime(v.startsAt)) - bounds.start;
                    const len = minutesBetween(v.startsAt, v.endsAt);
                    const dragging = drag?.visit.id === v.id && drag.moved;
                    const name = v.patient.childFirstName ?? v.patient.fullName;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        className={clsx(
                          styles.agendaGridVisit,
                          props.colourOf(v.practitionerId) === 1 && styles.agendaGridVisitIsSage,
                          statusClass[v.status],
                          props.selectedId === v.id && styles.agendaGridVisitIsSelected,
                          dragging && styles.agendaGridVisitIsDragging,
                        )}
                        style={
                          {
                            "--top": top,
                            "--len": len,
                            "--dy": dragging ? `${drag.dy}px` : "0px",
                          } as React.CSSProperties
                        }
                        aria-pressed={props.selectedId === v.id}
                        onPointerDown={(e) => onPointerDown(e, v)}
                        onPointerMove={onPointerMove}
                        onPointerUp={() => onPointerUp(v)}
                        onPointerCancel={() => setDrag(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            props.onSelect(v);
                          }
                        }}
                      >
                        <span className={styles.agendaGridVisitTime}>
                          {dragging && drag.target ? drag.target.time : clinicTime(v.startsAt)}
                        </span>
                        <span className={styles.agendaGridVisitName}>{name}</span>
                        {/* The visible text is the button's name; what doesn't fit is read out after it. */}
                        {len > 30 ? (
                          <span className={styles.agendaGridVisitService}>{v.serviceName}</span>
                        ) : (
                          <span className={styles.agendaGridVisitHidden}>{v.serviceName}</span>
                        )}
                        <span className={styles.agendaGridVisitHidden}>, {tS(v.status)}</span>
                      </button>
                    );
                  })}
                  {c.date === props.today &&
                  props.nowMinutes > bounds.start &&
                  props.nowMinutes < bounds.end ? (
                    <span
                      className={styles.agendaGridNow}
                      style={{ "--top": props.nowMinutes - bounds.start } as React.CSSProperties}
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function ClosedBlock({ segment: s, start }: { segment: Segment; start: number }) {
  const t = useTranslations("admin.agenda");
  const label =
    s.kind === "lunch"
      ? t("lunch")
      : s.kind === "blocked"
        ? t("blocked", { reason: s.reason ?? "" })
        : s.reason
          ? t("closedFor", { reason: s.reason })
          : t("closed");
  return (
    <div
      className={styles.agendaGridClosed}
      style={{ "--top": s.from - start, "--len": s.to - s.from } as React.CSSProperties}
    >
      {s.to - s.from >= 45 ? <span className={styles.agendaGridClosedLabel}>{label}</span> : null}
    </div>
  );
}
