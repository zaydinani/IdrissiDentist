"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { toClinicDate, zonedToUtc } from "@/lib/utils/dates";
import type { Locale } from "@/brand.config";
import { api, useAdminData } from "@/lib/admin/client";
import { dayLabel } from "@/lib/admin/format";
import { startTimes, type Gap } from "@/lib/admin/slots";
import { Button } from "@/components/ui/Button/Button";
import { Checkbox } from "@/components/ui/Checkbox/Checkbox";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Select } from "@/components/ui/Select/Select";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { useToast } from "@/components/ui/Toast/Toast";
import { Dialog } from "../Dialog/Dialog";
import { Notice } from "../Notice/Notice";
import type { BookingPrefill } from "../AdminShell/shell-context";
import styles from "./PhoneBookingDialog.module.scss";

interface Options {
  services: { id: string; name: string; durationMinutes: number; practitionerIds: string[] }[];
  practitioners: { id: string; name: string; shortName: string; workDays: number[] }[];
}

export interface PhoneBookingDialogProps {
  prefill: BookingPrefill;
  onClose: () => void;
  onBooked: () => void;
}

/** Booking taken on the phone or at the desk. Same-day times are allowed for staff. */
export function PhoneBookingDialog({ prefill, onClose, onBooked }: PhoneBookingDialogProps) {
  const t = useTranslations("admin.booking");
  const tA = useTranslations("admin.actions");
  const tE = useTranslations("admin.errors");
  const tL = useTranslations("admin.today.languages");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const options = useAdminData<Options>("/admin/booking-options");
  const [serviceId, setServiceId] = useState("check-ups");
  const [chosenPractitioner, setPractitionerId] = useState(prefill.practitionerId ?? "");
  const [date, setDate] = useState(prefill.date ?? toClinicDate(new Date()));
  const [time, setTime] = useState(prefill.time ?? "");
  const [found, setFound] = useState<{ key: string; gaps: Gap[] } | null>(null);
  const [fullName, setFullName] = useState(prefill.fullName ?? "");
  const [phone, setPhone] = useState(prefill.phone ?? "");
  const [email, setEmail] = useState(prefill.email ?? "");
  const [child, setChild] = useState(false);
  const [childName, setChildName] = useState("");
  const [reminderLocale, setReminderLocale] = useState<Locale>("fr");
  const [staffNote, setStaffNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const service = options.data?.services.find((s) => s.id === serviceId);
  const people = useMemo(
    () =>
      (options.data?.practitioners ?? []).filter(
        (p) => !service || service.practitionerIds.includes(p.id),
      ),
    [options.data, service],
  );

  // A dentist who doesn't do the chosen treatment falls back to the first one who does.
  const practitionerId = people.some((p) => p.id === chosenPractitioner)
    ? chosenPractitioner
    : (people[0]?.id ?? "");
  const gapsKey =
    practitionerId && service
      ? `/admin/free-times?date=${date}&practitionerId=${practitionerId}&minutes=${service.durationMinutes}`
      : null;
  const gaps = found && found.key === gapsKey ? found.gaps : null;

  useEffect(() => {
    if (!gapsKey) return;
    let live = true;
    void api<{ gaps: Gap[] }>(gapsKey).then((res) => {
      if (live) setFound({ key: gapsKey, gaps: res.data?.gaps ?? [] });
    });
    return () => {
      live = false;
    };
  }, [gapsKey]);

  const times = gaps && service ? startTimes(gaps, service.durationMinutes) : [];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFields({});
    if (!time) {
      setFields({ time: t("time") });
      return;
    }
    setBusy(true);
    const res = await api<{ visit: { startsAt: string } }>("/admin/appointments", {
      method: "POST",
      body: {
        serviceId,
        practitionerId,
        startsAt: zonedToUtc(date, time).toISOString(),
        fullName,
        phone,
        email,
        ...(child && childName ? { childFirstName: childName } : {}),
        reminderLocale,
        ...(staffNote ? { staffNote } : {}),
        consent,
        ...(prefill.messageId ? { messageId: prefill.messageId } : {}),
      },
    });
    setBusy(false);
    if (res.ok) {
      toast.show(
        t("booked", {
          name: child && childName ? childName : fullName,
          when: `${dayLabel(date, locale, "short")} ${time}`,
        }),
      );
      onBooked();
      onClose();
      return;
    }
    if (res.fields) setFields(res.fields);
    const key = res.error === "slotTaken" ? "overlap" : res.error;
    setError(
      key &&
        [
          "overlap",
          "outsideHours",
          "clinicClosed",
          "closure",
          "notWorking",
          "notBookable",
          "past",
          "network",
        ].includes(key)
        ? tE(key as "overlap")
        : tE("generic"),
    );
  }

  const fieldError = (name: string) =>
    fields[name] ? (fields[name] === "required" ? t("required") : t("invalid")) : undefined;

  return (
    <Dialog
      variant="side"
      title={t("title")}
      lead={
        prefill.messageId && prefill.fullName
          ? t("fromMessage", { name: prefill.fullName })
          : t("lead")
      }
      closeLabel={tA("close")}
      onClose={onClose}
    >
      {options.loading ? (
        <Skeleton shape="block" count={4} />
      ) : (
        <form className={styles.phoneBooking} onSubmit={submit} noValidate>
          {error ? (
            <Notice tone="warning" role="alert">
              {error}
            </Notice>
          ) : null}
          <div className={styles.phoneBookingRow}>
            <Field id="pb-service" label={t("treatment")}>
              {() => (
                <Select
                  id="pb-service"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  options={(options.data?.services ?? []).map((s) => ({
                    value: s.id,
                    label: `${s.name} · ${s.durationMinutes} min`,
                  }))}
                />
              )}
            </Field>
            <Field id="pb-dentist" label={t("dentist")}>
              {() => (
                <Select
                  id="pb-dentist"
                  value={practitionerId}
                  onChange={(e) => setPractitionerId(e.target.value)}
                  options={people.map((p) => ({ value: p.id, label: p.name }))}
                />
              )}
            </Field>
          </div>
          <Field id="pb-date" label={t("date")}>
            {() => (
              <Input
                id="pb-date"
                type="date"
                value={date}
                min={toClinicDate(new Date())}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTime("");
                }}
                required
              />
            )}
          </Field>
          <fieldset className={styles.phoneBookingTimes}>
            <legend className={styles.phoneBookingLegend}>{t("freeTimes")}</legend>
            {gaps === null ? (
              <p className={styles.phoneBookingHint}>{t("loadingFree")}</p>
            ) : times.length === 0 ? (
              <p className={styles.phoneBookingHint}>{t("noFree")}</p>
            ) : (
              <div className={styles.phoneBookingChips}>
                {times.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={clsx(
                      styles.phoneBookingChip,
                      slot === time && styles.phoneBookingChipIsActive,
                    )}
                    aria-pressed={slot === time}
                    onClick={() => setTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
            <Field
              id="pb-time"
              label={t("customTime")}
              error={fields.time ? t("required") : undefined}
            >
              {({ describedBy, invalid }) => (
                <Input
                  id="pb-time"
                  type="time"
                  step={300}
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  className={styles.phoneBookingTime}
                />
              )}
            </Field>
          </fieldset>
          <Field id="pb-name" label={t("fullName")} error={fieldError("fullName")} required>
            {({ describedBy, invalid }) => (
              <Input
                id="pb-name"
                autoComplete="off"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-describedby={describedBy}
                invalid={invalid}
                required
              />
            )}
          </Field>
          <div className={styles.phoneBookingRow}>
            <Field id="pb-phone" label={t("phone")} error={fieldError("phone")} required>
              {({ describedBy, invalid }) => (
                <Input
                  id="pb-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  required
                />
              )}
            </Field>
            <Field
              id="pb-email"
              label={t("email")}
              optionalLabel={t("optional")}
              error={fieldError("email")}
            >
              {({ describedBy, invalid }) => (
                <Input
                  id="pb-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>
          </div>
          <Toggle
            tone="sage"
            id="pb-child"
            label={t("child")}
            checked={child}
            onChange={(e) => setChild(e.target.checked)}
          />
          {child ? (
            <Field id="pb-child-name" label={t("childName")}>
              {() => (
                <Input
                  id="pb-child-name"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                />
              )}
            </Field>
          ) : null}
          <Field id="pb-locale" label={t("reminderLanguage")}>
            {() => (
              <Select
                id="pb-locale"
                value={reminderLocale}
                onChange={(e) => setReminderLocale(e.target.value as Locale)}
                options={(["fr", "ar", "en"] as const).map((l) => ({ value: l, label: tL(l) }))}
              />
            )}
          </Field>
          <Field
            id="pb-staff-note"
            label={t("staffNote")}
            hint={t("staffNoteHint")}
            optionalLabel={t("optional")}
          >
            {({ describedBy }) => (
              <Textarea
                id="pb-staff-note"
                rows={3}
                maxLength={500}
                value={staffNote}
                onChange={(e) => setStaffNote(e.target.value)}
                aria-describedby={describedBy}
              />
            )}
          </Field>
          <Checkbox
            id="pb-consent"
            label={t("consent")}
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            invalid={Boolean(fields.consent)}
          />
          <Button type="submit" size="lg" block loading={busy} disabled={busy || !consent}>
            {busy ? t("submitting") : t("submit")}
          </Button>
        </form>
      )}
    </Dialog>
  );
}
