"use client";

import { useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";
import { Link } from "@/lib/i18n/navigation";
import { addDays, toClinicDate, weekdayOf } from "@/lib/utils/dates";
import { api, useAdminData } from "@/lib/admin/client";
import type { TimeRange, WeeklyHours } from "@/lib/admin/agenda";
import { clinicDay, clinicTime, dayLabel } from "@/lib/admin/format";
import { useToast } from "@/components/ui/Toast/Toast";
import type { SchedulePerson } from "./WorkDays";
import styles from "./ScheduleBoard.module.scss";
import block from "./BlockTimeForm.module.scss";

type Period = "allDay" | "morning" | "afternoon" | "hours";
const PERIODS: Period[] = ["allDay", "morning", "afternoon", "hours"];

/** Close a day, a half day or a few hours, for the clinic or one dentist. */
export function BlockTimeForm({
  hours,
  people,
  onSaved,
}: {
  hours: WeeklyHours | null;
  people: SchedulePerson[];
  onSaved: () => void;
}) {
  const t = useTranslations("admin.schedule");
  const tA = useTranslations("admin.actions");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const tomorrow = addDays(toClinicDate(new Date()), 1);
  const [date, setDate] = useState(tomorrow);
  const [endDate, setEndDate] = useState("");
  const [period, setPeriod] = useState<Period>("allDay");
  const [start, setStart] = useState("10:00");
  const [end, setEnd] = useState("12:00");
  const [who, setWho] = useState("");
  const [holiday, setHoliday] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [clash, setClash] = useState<AppointmentRow[] | null>(null);

  const last = period === "allDay" && endDate > date ? endDate : date;
  const preview = useAdminData<{ appointments: AppointmentRow[] }>(
    date ? `/admin/agenda?from=${date}&to=${last}&practitionerId=${who || "both"}` : null,
  );
  const ranges: TimeRange[] = hours?.[String(weekdayOf(date)) as "1"] ?? [];
  const range: TimeRange | null =
    period === "allDay"
      ? null
      : period === "morning"
        ? (ranges[0] ?? null)
        : period === "afternoon"
          ? (ranges[1] ?? null)
          : { start, end };
  const booked = (preview.data?.appointments ?? []).filter((a) => {
    if (a.status !== "pending" && a.status !== "confirmed") return false;
    return !range || (clinicTime(a.startsAt) < range.end && clinicTime(a.endsAt) > range.start);
  });

  async function submit(force: boolean) {
    if (reason.trim().length < 2) {
      setError(t("reasonRequired"));
      return;
    }
    setBusy(true);
    setError(null);
    const kind = who ? "away" : holiday && period === "allDay" ? "holiday" : "blocked";
    const res = await api<{ visits?: AppointmentRow[] }>("/admin/closures", {
      method: "POST",
      body: {
        date,
        ...(period === "allDay" && endDate > date ? { endDate } : {}),
        period,
        ...(period === "hours" ? { start, end } : {}),
        ...(who ? { practitionerId: who } : {}),
        kind,
        reason: reason.trim(),
        force,
      },
    });
    setBusy(false);
    if (res.status === 409) {
      setClash(res.data?.visits ?? booked);
      return;
    }
    if (!res.ok) {
      setError(res.status === 400 ? t("invalidBlock") : tA("failed"));
      return;
    }
    toast.show(t("blocked"));
    setReason("");
    setClash(null);
    onSaved();
  }

  return (
    <section className={block.blockTime} data-scheme="ink" aria-labelledby="block-title">
      <p className={block.blockTimeEyebrow}>{t("blockEyebrow")}</p>
      <h2 id="block-title" className={block.blockTimeTitle}>
        {t("blockTitle")}
      </h2>
      <form
        className={block.blockTimeForm}
        onSubmit={(e) => {
          e.preventDefault();
          void submit(false);
        }}
      >
        <label className={block.blockTimeField}>
          {t("date")}
          <input
            type="date"
            className={block.blockTimeInput}
            required
            min={toClinicDate(new Date())}
            value={date}
            onChange={(e) => (setDate(e.target.value), setClash(null))}
          />
        </label>
        <div className={block.blockTimeChips} role="radiogroup" aria-label={t("period")}>
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={period === p}
              className={clsx(block.blockTimeChip, period === p && block.blockTimeChipIsOn)}
              onClick={() => (setPeriod(p), setClash(null))}
            >
              {t(p === "hours" ? "hoursChip" : p)}
            </button>
          ))}
        </div>
        {period === "hours" ? (
          <div className={block.blockTimePair}>
            <label className={block.blockTimeField}>
              {t("from")}
              <input
                type="time"
                step={300}
                className={block.blockTimeInput}
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label className={block.blockTimeField}>
              {t("to")}
              <input
                type="time"
                step={300}
                className={block.blockTimeInput}
                value={end}
                min={start}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
          </div>
        ) : null}
        {period === "allDay" ? (
          <label className={block.blockTimeField}>
            {t("until")}
            <input
              type="date"
              className={block.blockTimeInput}
              min={date}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>
        ) : null}
        <label className={block.blockTimeField}>
          {t("for")}
          <select
            className={block.blockTimeInput}
            value={who}
            onChange={(e) => setWho(e.target.value)}
          >
            <option value="">{t("wholeClinic")}</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        {!who && period === "allDay" ? (
          <label className={block.blockTimeCheck}>
            <input
              type="checkbox"
              checked={holiday}
              onChange={(e) => setHoliday(e.target.checked)}
            />
            {t("isHoliday")}
          </label>
        ) : null}
        <label className={block.blockTimeField}>
          {t("reason")}
          <input
            className={block.blockTimeInput}
            maxLength={120}
            value={reason}
            placeholder={t("reasonPlaceholder")}
            aria-invalid={Boolean(error) || undefined}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        {error ? (
          <p className={block.blockTimeError} role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className={block.blockTimeSubmit} disabled={busy}>
          {busy ? tA("saving") : t("blockSubmit")}
        </button>
      </form>
      {clash ? (
        <div className={block.blockTimeClash} role="alert">
          <p>{t("clashText", { n: clash.length })}</p>
          <ul className={block.blockTimeClashList}>
            {clash.map((a) => (
              <li key={a.id}>
                <Link href={`/admin/appointments/${a.id}`} className={block.blockTimeClashLink}>
                  {dayLabel(clinicDay(a.startsAt), locale, "short")}, {clinicTime(a.startsAt)} ·{" "}
                  {a.patient.fullName}
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" className={styles.scheduleLink} onClick={() => void submit(true)}>
            {t("blockAnyway")}
          </button>
        </div>
      ) : (
        <p className={block.blockTimeHint} aria-live="polite">
          {booked.length > 0 ? t("bookedWarning", { n: booked.length }) : t("noneBooked")}
        </p>
      )}
    </section>
  );
}
