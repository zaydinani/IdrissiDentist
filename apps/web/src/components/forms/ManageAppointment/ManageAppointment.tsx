"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import type { Locale } from "@/brand.config";
import type { PagesContent } from "@/lib/data/content-pages";
import type { AppointmentDisplay } from "@/lib/booking/view";
import type { StatusKind } from "@/components/ui/StatusPill/StatusPill";
import { bookHref } from "@/lib/data/page-data";
import { formatClinicDate, weekdayOf, zonedToUtc } from "@/lib/utils/dates";
import type { ManageResult } from "@/app/[locale]/(site)/appointment/[token]/actions";
import { BookingCalendar } from "@/components/forms/BookingCalendar/BookingCalendar";
import { SlotPicker } from "@/components/forms/SlotPicker/SlotPicker";
import { AppointmentCard } from "@/components/sections/AppointmentCard/AppointmentCard";
import { CallCard } from "@/components/sections/CallCard/CallCard";
import { Button } from "@/components/ui/Button/Button";
import { Field } from "@/components/ui/Field/Field";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import styles from "./ManageAppointment.module.scss";

export interface ManageNextTime {
  date: string;
  time: string;
}

export interface ManageAppointmentProps {
  token: string;
  locale: Locale;
  intl: string;
  initial: AppointmentDisplay;
  nextTimes: ManageNextTime[];
  window: { today: string; first: string; last: string };
  copy: {
    manage: PagesContent["manage"];
    day: PagesContent["book"]["day"];
    time: PagesContent["book"]["time"];
    reference: string;
  };
  statusLabels: Record<StatusKind, string>;
  where: string[];
  call: { href: string; label: string };
  whatsapp: { href: string; label: string };
  cancel: (token: unknown, reason: unknown, locale: unknown) => Promise<ManageResult>;
  reschedule: (token: unknown, startsAt: unknown, locale: unknown) => Promise<ManageResult>;
}

type Mode = "idle" | "reschedule" | "cancel";
type Done = "rescheduled" | "cancelled" | null;
const PANEL_ID = "manage-panel-title";

/** The card plus what can still be done with it: move, cancel, or call when it's too late. */
export function ManageAppointment({
  token,
  locale,
  intl,
  initial,
  nextTimes,
  window: win,
  copy,
  statusLabels,
  where,
  call,
  whatsapp,
  cancel,
  reschedule,
}: ManageAppointmentProps) {
  const m = copy.manage;
  const [appt, setAppt] = useState(initial);
  const [mode, setMode] = useState<Mode>("idle");
  const [done, setDone] = useState<Done>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [choice, setChoice] = useState<ManageNextTime | null>(null);
  const [fullCalendar, setFullCalendar] = useState(false);
  const [calendarDate, setCalendarDate] = useState<string | undefined>(undefined);
  const [reason, setReason] = useState("");
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    panelTitle.current?.focus();
  }, [mode, done]);

  const switchTo = (next: Mode) => {
    moved.current = true;
    setError(null);
    setMode(next);
  };

  const run = (action: () => Promise<ManageResult>, onDone: Exclude<Done, null>) => {
    setPending(true);
    setError(null);
    startTransition(async () => {
      const result = await action();
      setPending(false);
      if (result.ok) {
        setAppt(result.appointment);
        moved.current = true;
        setDone(onDone);
        setMode("idle");
        return;
      }
      // The 24-hour line can pass while the page is open: show the locked state then.
      if (result.reason === "tooLate") setAppt((a) => ({ ...a, state: "locked" }));
      setError(result.reason === "slotTaken" ? copy.time.none : m.failed);
    });
  };

  const dateLabel = (date: string) =>
    formatClinicDate(date, intl, { weekday: "short", day: "numeric", month: "short" });

  const card = (
    <AppointmentCard
      layout="compact"
      date={appt.date}
      time={appt.time}
      intl={intl}
      what={appt.serviceName}
      who={`${m.with} ${appt.practitionerName}`}
      status={{ kind: appt.status, label: statusLabels[appt.status] }}
      where={{ label: "", lines: where }}
      reference={{ label: copy.reference, value: appt.reference }}
      className={clsx(appt.state === "cancelled" && styles.manageCardIsCancelled)}
    />
  );

  const lockedNote =
    appt.state === "locked" ? (
      <CallCard call={call} whatsapp={whatsapp} tone="clay" className={styles.manageCall} />
    ) : null;

  let panel: React.ReactNode;
  if (done === "rescheduled" && appt.state !== "upcoming") {
    panel = (
      <div className={styles.manageDone}>
        <SmileLine variant="inline" draw className={styles.manageSmile} />
        <h2 ref={panelTitle} tabIndex={-1} id={PANEL_ID} className={styles.manageTitle}>
          {m.rescheduled.title}
        </h2>
        <p className={styles.manageText}>{m.rescheduled.text}</p>
        {lockedNote}
      </div>
    );
  } else if (done === "cancelled" || (appt.state === "cancelled" && !done)) {
    panel = (
      <>
        <h2 ref={panelTitle} tabIndex={-1} id={PANEL_ID} className={styles.manageTitle}>
          {m.cancelled.title}
        </h2>
        <p className={styles.manageText}>{m.cancelled.text}</p>
        <Button href={bookHref({ treatment: appt.serviceId })} variant="strong">
          {m.cancelled.book}
        </Button>
      </>
    );
  } else if (appt.state === "past") {
    panel = (
      <>
        <h2 id={PANEL_ID} className={styles.manageTitle}>
          {m.past.title}
        </h2>
        <p className={styles.manageText}>{m.past.text}</p>
        <Button href={bookHref()} variant="strong">
          {m.past.book}
        </Button>
      </>
    );
  } else if (appt.state === "locked") {
    panel = (
      <>
        <h2 id={PANEL_ID} className={styles.manageTitle}>
          {m.locked.title}
        </h2>
        <p className={styles.manageText}>{m.locked.text}</p>
        {lockedNote}
      </>
    );
  } else if (mode === "reschedule") {
    const fromCalendar = fullCalendar && calendarDate;
    panel = (
      <>
        <h2 ref={panelTitle} tabIndex={-1} id={PANEL_ID} className={styles.manageTitle}>
          {m.reschedulePanel.title}
        </h2>
        {!fullCalendar ? (
          nextTimes.length ? (
            <fieldset className={styles.manageTimes} aria-labelledby={PANEL_ID}>
              <p className={styles.manageText}>{m.reschedulePanel.text}</p>
              <div className={styles.manageTimesList}>
                {nextTimes.map((t) => {
                  const id = `next-${t.date}-${t.time.replace(":", "")}`;
                  return (
                    <label key={id} htmlFor={id} className={styles.manageTime}>
                      <input
                        id={id}
                        type="radio"
                        name="next-time"
                        checked={choice?.date === t.date && choice.time === t.time}
                        onChange={() => setChoice(t)}
                        className={styles.manageTimeInput}
                      />
                      <span>{dateLabel(t.date)}</span>
                      <span className={styles.manageTimeClock} dir="ltr">
                        {t.time}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <p className={styles.manageText}>{m.reschedulePanel.none}</p>
          )
        ) : (
          <div className={styles.manageCalendar}>
            <BookingCalendar
              treatment={appt.serviceId}
              dentist={appt.practitionerId}
              value={calendarDate}
              onChange={(d) => {
                setCalendarDate(d);
                setChoice(null);
              }}
              window={win}
              intl={intl}
              labels={copy.day}
              labelledBy={PANEL_ID}
            />
            {fromCalendar ? (
              <SlotPicker
                treatment={appt.serviceId}
                dentist={appt.practitionerId}
                date={calendarDate}
                isSaturday={weekdayOf(calendarDate) === 6}
                value={choice?.date === calendarDate ? choice.time : undefined}
                onChange={(time) => setChoice({ date: calendarDate, time })}
                labels={{ ...copy.time, retry: copy.day.retry }}
                labelledBy={PANEL_ID}
              />
            ) : null}
          </div>
        )}
        {!fullCalendar ? (
          <button type="button" className={styles.manageLink} onClick={() => setFullCalendar(true)}>
            {m.reschedulePanel.fullCalendar}
          </button>
        ) : null}
        <div className={styles.manageActions}>
          <Button
            variant="strong"
            loading={pending}
            disabled={!choice}
            onClick={() =>
              choice &&
              run(
                () => reschedule(token, zonedToUtc(choice.date, choice.time).toISOString(), locale),
                "rescheduled",
              )
            }
          >
            {m.reschedulePanel.confirm}
          </Button>
          <Button variant="quiet" onClick={() => switchTo("idle")}>
            {m.cancelPanel.keep}
          </Button>
        </div>
      </>
    );
  } else if (mode === "cancel") {
    panel = (
      <>
        <h2 ref={panelTitle} tabIndex={-1} id={PANEL_ID} className={styles.manageTitle}>
          {m.cancelPanel.title}
        </h2>
        <Field id="manage-reason" label={m.cancelPanel.reason} hint={m.cancelPanel.reasonHint}>
          {({ describedBy }) => (
            <Textarea
              id="manage-reason"
              rows={3}
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-describedby={describedBy}
            />
          )}
        </Field>
        <div className={styles.manageActions}>
          <Button
            variant="secondary"
            loading={pending}
            className={styles.manageDanger}
            onClick={() => run(() => cancel(token, reason, locale), "cancelled")}
          >
            {m.cancelPanel.confirm}
          </Button>
          <Button variant="quiet" onClick={() => switchTo("idle")}>
            {m.cancelPanel.keep}
          </Button>
        </div>
      </>
    );
  } else {
    panel = (
      <>
        {done === "rescheduled" ? (
          <div className={styles.manageDone}>
            <SmileLine variant="inline" draw className={styles.manageSmile} />
            <h2 ref={panelTitle} tabIndex={-1} id={PANEL_ID} className={styles.manageTitle}>
              {m.rescheduled.title}
            </h2>
            <p className={styles.manageText}>{m.rescheduled.text}</p>
          </div>
        ) : (
          <>
            <h2 ref={panelTitle} tabIndex={-1} id={PANEL_ID} className={styles.manageTitle}>
              {m.upcoming.title}
            </h2>
            <p className={styles.manageText}>{m.upcoming.text}</p>
          </>
        )}
        <div className={styles.manageActions}>
          <Button variant="strong" onClick={() => switchTo("reschedule")}>
            {m.upcoming.reschedule}
          </Button>
          <Button
            variant="secondary"
            className={styles.manageDanger}
            onClick={() => switchTo("cancel")}
          >
            {m.upcoming.cancel}
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className={styles.manage}>
      {card}
      <section className={styles.managePanel} aria-labelledby={PANEL_ID}>
        {panel}
        <p role="alert" className={error ? styles.manageError : styles.manageErrorIsEmpty}>
          {error}
        </p>
      </section>
      <p className={styles.manageNote}>{copy.manage.footnote}</p>
    </div>
  );
}
