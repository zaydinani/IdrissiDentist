"use client";

import { useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { Link } from "@/lib/i18n/navigation";
import {
  DETAIL_FIELDS,
  DETAIL_MAX,
  type BookDetails,
  type DetailError,
  type DetailField,
} from "@/lib/booking/details";
import { Checkbox } from "@/components/ui/Checkbox/Checkbox";
import { ChipGroup } from "@/components/ui/ChipGroup/ChipGroup";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import styles from "./BookingDetails.module.scss";

export interface BookingDetailsLabels {
  fullName: string;
  phone: string;
  phoneHint: string;
  email: string;
  emailHint: string;
  forChild: string;
  childName: string;
  note: string;
  noteHint: string;
  noteCounter: string;
  reminder: string;
  consent: string;
  consentLink: string;
}

export interface BookingDetailsProps {
  value: BookDetails;
  /** A state setter: each field updates from the latest values, never a stale copy. */
  onChange: React.Dispatch<React.SetStateAction<BookDetails>>;
  /** Shown only after the person tried to continue. */
  errors: Partial<Record<DetailField, DetailError>>;
  labels: BookingDetailsLabels;
  summaryRef: React.RefObject<HTMLDivElement | null>;
}

const LOCALES: readonly Locale[] = ["en", "fr", "ar"];
export const detailId = (f: DetailField) => `book-${f}`;

/** Step 5. Name and phone are required; everything else is optional except consent. */
export function BookingDetails({
  value,
  onChange,
  errors,
  labels,
  summaryRef,
}: BookingDetailsProps) {
  const t = useTranslations("form");
  const tLang = useTranslations("language");
  // Functional update: two quick changes before a re-render must not undo each other.
  const set = <K extends keyof BookDetails>(key: K, v: BookDetails[K]) =>
    onChange((prev) => ({ ...prev, [key]: v }));

  const message = (f: DetailField) => {
    const key = errors[f];
    if (!key) return undefined;
    if (key === "tooLong")
      return t("tooLong", { max: DETAIL_MAX[f as keyof typeof DETAIL_MAX] ?? 0 });
    return t(key);
  };
  const fieldLabel = (f: DetailField) =>
    f === "childFirstName" ? labels.childName : f === "consent" ? labels.consentLink : labels[f];
  const listed = DETAIL_FIELDS.filter((f) => errors[f]);
  const [consentBefore, consentAfter] = labels.consent.includes("{link}")
    ? labels.consent.split("{link}")
    : [labels.consent, undefined];

  return (
    <div className={styles.bookingDetails}>
      <div
        ref={summaryRef}
        tabIndex={-1}
        role="alert"
        className={
          listed.length ? styles.bookingDetailsSummary : styles.bookingDetailsSummaryIsEmpty
        }
      >
        {listed.length ? (
          <>
            <p>{t("errorSummary")}</p>
            <ul role="list" className={styles.bookingDetailsSummaryList}>
              {listed.map((f) => (
                <li key={f}>
                  <a href={`#${detailId(f)}`} className={styles.bookingDetailsSummaryLink}>
                    {fieldLabel(f)}: {message(f)}
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      <div className={styles.bookingDetailsRow}>
        <Field
          id={detailId("fullName")}
          label={labels.fullName}
          required
          error={message("fullName")}
        >
          {({ describedBy, invalid }) => (
            <Input
              id={detailId("fullName")}
              autoComplete="name"
              required
              maxLength={DETAIL_MAX.fullName}
              value={value.fullName}
              onChange={(e) => set("fullName", e.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
        <Field
          id={detailId("phone")}
          label={labels.phone}
          hint={labels.phoneHint}
          required
          error={message("phone")}
        >
          {({ describedBy, invalid }) => (
            <Input
              id={detailId("phone")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              required
              value={value.phone}
              onChange={(e) => set("phone", e.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
      </div>

      <Field
        id={detailId("email")}
        label={labels.email}
        hint={labels.emailHint}
        error={message("email")}
      >
        {({ describedBy, invalid }) => (
          <Input
            id={detailId("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            maxLength={120}
            value={value.email}
            onChange={(e) => set("email", e.target.value)}
            aria-describedby={describedBy}
            invalid={invalid}
          />
        )}
      </Field>

      <Toggle
        id="book-forChild"
        label={labels.forChild}
        checked={value.forChild}
        onChange={(e) => set("forChild", e.target.checked)}
      />
      {value.forChild ? (
        <Field
          id={detailId("childFirstName")}
          label={labels.childName}
          required
          error={message("childFirstName")}
        >
          {({ describedBy, invalid }) => (
            <Input
              id={detailId("childFirstName")}
              autoComplete="off"
              required
              maxLength={DETAIL_MAX.childFirstName}
              value={value.childFirstName}
              onChange={(e) => set("childFirstName", e.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
      ) : null}

      <Field
        id={detailId("note")}
        label={labels.note}
        hint={labels.noteHint}
        error={message("note")}
      >
        {({ describedBy, invalid }) => (
          <Textarea
            id={detailId("note")}
            rows={3}
            maxLength={DETAIL_MAX.note}
            value={value.note}
            onChange={(e) => set("note", e.target.value)}
            aria-describedby={describedBy}
            invalid={invalid}
            counterLabel={(left) =>
              labels.noteCounter
                .replace("{count}", String(DETAIL_MAX.note - left))
                .replace("{max}", String(DETAIL_MAX.note))
            }
          />
        )}
      </Field>

      <div className={styles.bookingDetailsReminder}>
        <p className={styles.bookingDetailsLabel} aria-hidden="true">
          {labels.reminder}
        </p>
        <ChipGroup
          label={labels.reminder}
          options={LOCALES.map((l) => ({ value: l, label: tLang(l) }))}
          value={value.reminderLocale}
          onChange={(l) => set("reminderLocale", l)}
        />
      </div>

      <Checkbox
        id={detailId("consent")}
        checked={value.consent}
        onChange={(e) => set("consent", e.target.checked)}
        invalid={Boolean(errors.consent)}
        aria-describedby={errors.consent ? `${detailId("consent")}-error` : undefined}
        label={
          <>
            {consentBefore}{" "}
            {consentAfter === undefined ? (
              <>
                (
                <Link href="/privacy" className={styles.bookingDetailsLink}>
                  {labels.consentLink}
                </Link>
                )
              </>
            ) : (
              <>
                <Link href="/privacy" className={styles.bookingDetailsLink}>
                  {labels.consentLink}
                </Link>
                {consentAfter}
              </>
            )}
          </>
        }
      />
      {errors.consent ? (
        <p id={`${detailId("consent")}-error`} className={styles.bookingDetailsError}>
          {message("consent")}
        </p>
      ) : null}
    </div>
  );
}
