"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Locale } from "@/brand.config";
import type { PagesContent } from "@/lib/data/content-pages";
import type { ServiceId } from "@/lib/data/schemas";
import {
  bookingInput,
  detailErrors,
  emptyDetails,
  type BookDetails,
  type DetailError,
  type DetailField,
} from "@/lib/booking/details";
import type { ConfirmFailure } from "@/lib/booking/result";
import {
  BOOK_STEPS,
  bookQuery,
  parseBookSearch,
  resolveBookState,
  type BookSearch,
  type BookServiceInfo,
} from "@/lib/booking/state";
import { formatClinicDate, weekdayOf, zonedToUtc } from "@/lib/utils/dates";
import { BookingCalendar } from "@/components/forms/BookingCalendar/BookingCalendar";
import { BookingDetails } from "@/components/forms/BookingDetails/BookingDetails";
import { OptionCards } from "@/components/forms/OptionCards/OptionCards";
import { SlotPicker } from "@/components/forms/SlotPicker/SlotPicker";
import { CallCard } from "@/components/sections/CallCard/CallCard";
import { Button } from "@/components/ui/Button/Button";
import { CheckList } from "@/components/ui/CheckList/CheckList";
import { Icon } from "@/components/ui/Icon/Icon";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { StepBar } from "@/components/ui/StepBar/StepBar";
import styles from "./BookingFlow.module.scss";

export interface BookServiceOption extends BookServiceInfo {
  label: string;
  detail: string;
}

export interface BookDentistOption {
  id: string;
  name: string;
  /** "At the clinic Tue & Thu". */
  worksOn: string;
}

export interface BookingFlowProps {
  locale: Locale;
  intl: string;
  copy: PagesContent["book"];
  services: BookServiceOption[];
  dentists: BookDentistOption[];
  window: { today: string; first: string; last: string };
  call: { href: string; label: string };
  whatsapp: { href: string; label: string };
  confirm: (input: unknown, locale: unknown) => Promise<ConfirmFailure>;
}

const TITLE_ID = "book-step-title";

/**
 * The six booking steps on one page. Choices live in the URL (history.pushState keeps
 * Next's router in step without a server round trip); the person's details stay in
 * this component only.
 */
export function BookingFlow({
  locale,
  intl,
  copy,
  services,
  dentists,
  window: win,
  call,
  whatsapp,
  confirm,
}: BookingFlowProps) {
  const params = useSearchParams();
  // A choice shows at once: the URL the router reports catches up a moment later, sometimes
  // one step at a time. `seen` holds the URL the choices started from and every step pushed
  // since, so a late report of an in-between step never flashes the old step back (anything
  // typed into a step that unmounts for a moment is lost). Back/forward go elsewhere and win.
  const [optimistic, setOptimistic] = useState<{ seen: string[]; query: string } | null>(null);
  const live = params.toString();
  const query =
    optimistic && live !== optimistic.query && optimistic.seen.includes(live)
      ? optimistic.query
      : live;
  const [details, setDetails] = useState<BookDetails>(() => emptyDetails(locale));
  const [showErrors, setShowErrors] = useState(false);
  const [failure, setFailure] = useState<ConfirmFailure | null>(null);
  const [pending, setPending] = useState(false);
  const startedAt = useRef(0);
  const trapRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  // Which way the last step change went: the new step slides in from that side.
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Back/forward: forget the chain, so the page shows the step the browser went to.
  useEffect(() => {
    const reset = () => setOptimistic(null);
    window.addEventListener("popstate", reset);
    return () => window.removeEventListener("popstate", reset);
  }, []);

  const errors = detailErrors(details);
  const detailsValid = Object.keys(errors).length === 0;
  const state = resolveBookState(
    parseBookSearch(new URLSearchParams(query)),
    services,
    win,
    detailsValid,
  );
  const { step } = state;
  const service = services.find((s) => s.id === state.treatment);
  const isEmergency = state.treatment === "emergencies";

  // After a step change, move focus to the new step's title so screen readers follow.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    titleRef.current?.focus();
  }, [step]);

  const go = (next: Partial<BookSearch>, nextStep: number = step) => {
    const merged = { ...next, step: nextStep as BookSearch["step"] };
    moved.current = nextStep !== step;
    if (nextStep !== step) setDirection(nextStep > step ? 1 : -1);
    setFailure(null);
    const nextQuery = bookQuery(merged);
    // Keep the chain while the router is still behind; start a new one once it caught up.
    setOptimistic((prev) =>
      prev && prev.query !== live && prev.seen.includes(live)
        ? { seen: [...prev.seen, prev.query], query: nextQuery }
        : { seen: [live], query: nextQuery },
    );
    window.history.pushState(null, "", `?${nextQuery}`);
  };
  const keep = {
    treatment: state.treatment,
    dentist: state.dentist,
    date: state.date,
    time: state.time,
  };

  const chooseTreatment = (id: ServiceId) => go({ treatment: id });
  const chooseDentist = (id: string) => go({ treatment: state.treatment, dentist: id });
  const chooseDate = (date: string) => go({ ...keep, date, time: undefined });
  const chooseTime = (time: string) => go({ ...keep, time });

  const stepValid =
    step === 1
      ? Boolean(service) && !isEmergency
      : step === 2
        ? Boolean(state.dentist)
        : step === 3
          ? Boolean(state.date)
          : step === 4
            ? Boolean(state.time)
            : detailsValid;

  const onContinue = () => {
    if (step === 5 && !detailsValid) {
      setShowErrors(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    if (!stepValid) return;
    go(keep, Math.min(step + 1, BOOK_STEPS));
  };

  const onConfirm = () => {
    if (!service || !state.dentist || !state.date || !state.time || pending) return;
    const input = bookingInput(
      {
        serviceId: service.id,
        practitionerId: state.dentist,
        startsAt: zonedToUtc(state.date, state.time).toISOString(),
      },
      details,
      startedAt.current,
    );
    setPending(true);
    setFailure(null);
    startTransition(async () => {
      // A filled honeypot goes to the server, which answers like a failure and saves nothing.
      const result = await confirm({ ...input, website: trapRef.current?.value ?? "" }, locale);
      // On success the action redirects and never returns here.
      setPending(false);
      setFailure(result ?? null);
    });
  };

  const dentistName = (id: string | undefined) =>
    id === "any" ? copy.dentist.firstAvailable : dentists.find((d) => d.id === id)?.name;
  const dateText = (date: string | undefined) =>
    date
      ? formatClinicDate(date, intl, { weekday: "long", day: "numeric", month: "long" })
      : undefined;

  const dentistOptions = service
    ? [
        ...(!service.autoDentist
          ? [
              {
                value: "any",
                label: copy.dentist.firstAvailable,
                detail: copy.dentist.firstAvailableDetail,
              },
            ]
          : []),
        ...dentists
          .filter((d) => service.practitionerIds.includes(d.id))
          .map((d) => ({ value: d.id, label: d.name, detail: d.worksOn })),
      ]
    : [];

  const summaryRows = [
    { label: copy.summary.treatment, value: service?.label },
    { label: copy.summary.dentist, value: dentistName(state.dentist) },
    { label: copy.summary.day, value: dateText(state.date) },
    { label: copy.summary.time, value: state.time },
  ];

  const reviewRows: { label: string; value: string | undefined; step: number }[] = [
    { label: copy.review.rows.treatment, value: service?.label, step: 1 },
    { label: copy.review.rows.dentist, value: dentistName(state.dentist), step: 2 },
    {
      label: copy.review.rows.when,
      value: `${dateText(state.date) ?? ""} · ${state.time ?? ""}`,
      step: 3,
    },
    { label: copy.review.rows.name, value: details.fullName, step: 5 },
    { label: copy.review.rows.phone, value: details.phone, step: 5 },
    ...(details.note.trim()
      ? [{ label: copy.review.rows.note, value: details.note, step: 5 }]
      : []),
  ];

  const titles = [
    copy.treatment.title,
    copy.dentist.title,
    copy.day.title,
    copy.time.title,
    copy.details.title,
    copy.review.title,
  ];

  return (
    <div className={styles.bookingFlow}>
      <StepBar
        steps={copy.steps}
        current={step}
        label={copy.stepsLabel}
        className={styles.bookingFlowBar}
      />

      <div className={styles.bookingFlowGrid}>
        <section className={styles.bookingFlowCard} aria-labelledby={TITLE_ID}>
          <h2 id={TITLE_ID} ref={titleRef} tabIndex={-1} className={styles.bookingFlowTitle}>
            {titles[step - 1]}
          </h2>

          <div
            key={step}
            className={styles.bookingFlowStep}
            data-direction={direction === 1 ? "next" : "back"}
          >
            {step === 1 ? (
              <>
                <OptionCards
                  name="treatment"
                  labelledBy={TITLE_ID}
                  value={state.treatment}
                  onChange={chooseTreatment}
                  options={services.map((s) => ({
                    value: s.id,
                    label: s.label,
                    detail: s.detail,
                    ...(s.bookableOnline ? {} : { tone: "urgent" as const }),
                  }))}
                />
                {isEmergency ? (
                  <CallCard
                    tone="clay"
                    title={copy.treatment.emergencyTitle}
                    text={copy.treatment.emergencyText}
                    call={call}
                    whatsapp={whatsapp}
                    className={styles.bookingFlowCall}
                  />
                ) : null}
              </>
            ) : null}

            {step === 2 ? (
              <>
                {service?.autoDentist ? (
                  <p className={styles.bookingFlowNote}>{copy.dentist.orthoNote}</p>
                ) : null}
                <OptionCards
                  name="dentist"
                  labelledBy={TITLE_ID}
                  value={state.dentist}
                  onChange={chooseDentist}
                  options={dentistOptions}
                />
              </>
            ) : null}

            {step === 3 && state.treatment && state.dentist ? (
              <BookingCalendar
                treatment={state.treatment}
                dentist={state.dentist}
                value={state.date}
                onChange={chooseDate}
                window={win}
                intl={intl}
                labels={copy.day}
                labelledBy={TITLE_ID}
              />
            ) : null}

            {step === 4 && state.treatment && state.dentist && state.date ? (
              <>
                <p className={styles.bookingFlowNote}>{dateText(state.date)}</p>
                <SlotPicker
                  treatment={state.treatment}
                  dentist={state.dentist}
                  date={state.date}
                  isSaturday={weekdayOf(state.date) === 6}
                  value={state.time}
                  onChange={chooseTime}
                  labelledBy={TITLE_ID}
                  labels={{ ...copy.time, retry: copy.day.retry }}
                />
              </>
            ) : null}

            {step === 5 ? (
              <BookingDetails
                value={details}
                onChange={setDetails}
                errors={showErrors ? errors : ({} as Partial<Record<DetailField, DetailError>>)}
                labels={copy.details}
                summaryRef={summaryRef}
              />
            ) : null}

            {/* Honeypot: off-screen and skipped by keyboards and screen readers; bots fill it. */}
            <div className={styles.bookingFlowTrap} aria-hidden="true">
              <label htmlFor="book-website">Website</label>
              <input id="book-website" ref={trapRef} type="text" tabIndex={-1} autoComplete="off" />
            </div>

            {step === 6 ? (
              <>
                <dl className={styles.bookingFlowReview}>
                  {reviewRows.map((r) => (
                    <div key={r.label} className={styles.bookingFlowReviewRow}>
                      <dt className={styles.bookingFlowReviewLabel}>{r.label}</dt>
                      <dd className={styles.bookingFlowReviewValue}>{r.value}</dd>
                      <dd className={styles.bookingFlowReviewEdit}>
                        <button
                          type="button"
                          className={styles.bookingFlowEdit}
                          onClick={() => go(keep, r.step)}
                        >
                          {copy.edit}
                          <span className={styles.bookingFlowHidden}>: {r.label}</span>
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>
                <div
                  role="alert"
                  className={failure ? styles.bookingFlowFailure : styles.bookingFlowHidden}
                >
                  {failure ? (
                    failure.reason === "slotTaken" ? (
                      <>
                        <p>{copy.review.slotTaken}</p>
                        <Button
                          variant="secondary"
                          onClick={() => go({ ...keep, time: undefined }, 4)}
                        >
                          {copy.review.chooseAnother}
                        </Button>
                      </>
                    ) : (
                      <p>{copy.review.failed}</p>
                    )
                  ) : null}
                </div>
              </>
            ) : null}
          </div>

          <div className={styles.bookingFlowFoot}>
            <p className={styles.bookingFlowStepOf}>
              {copy.stepOf
                .replace("{current}", String(step))
                .replace("{total}", String(BOOK_STEPS))}
            </p>
            <div className={styles.bookingFlowActions}>
              {step > 1 ? (
                <Button
                  variant="quiet"
                  onClick={() => go(keep, step - 1)}
                  icon={<Icon icon={ArrowLeft} size="sm" flipInRtl />}
                >
                  {copy.back}
                </Button>
              ) : null}
              {step < BOOK_STEPS ? (
                <Button
                  variant="primary"
                  size="lg"
                  aria-disabled={!stepValid || undefined}
                  className={clsx(!stepValid && styles.bookingFlowContinueIsDisabled)}
                  onClick={onContinue}
                  icon={<Icon icon={ArrowRight} size="sm" flipInRtl />}
                  iconPosition="end"
                >
                  {copy.continue}
                </Button>
              ) : (
                <Button variant="primary" size="lg" loading={pending} onClick={onConfirm}>
                  {pending ? copy.review.confirming : copy.review.confirm}
                </Button>
              )}
            </div>
          </div>
        </section>

        <aside className={styles.bookingFlowAside} aria-label={copy.summary.title}>
          <div className={styles.bookingFlowSummary} data-scheme="ink">
            <p className={styles.bookingFlowSummaryTitle}>{copy.summary.title}</p>
            <dl className={styles.bookingFlowSummaryList}>
              {summaryRows.map((r) => (
                <div key={r.label} className={styles.bookingFlowSummaryRow}>
                  <dt className={styles.bookingFlowSummaryLabel}>{r.label}</dt>
                  <dd className={styles.bookingFlowSummaryValue}>
                    {r.value ?? copy.summary.empty}
                  </dd>
                </div>
              ))}
            </dl>
            <SmileLine variant="inline" className={styles.bookingFlowSummarySmile} />
          </div>
          <div className={styles.bookingFlowReassure} data-scheme="sage">
            <CheckList items={copy.reassurance} />
          </div>
        </aside>
      </div>
    </div>
  );
}
