"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  DATA_REQUEST_FIELDS,
  DATA_REQUEST_KINDS,
  DATA_REQUEST_MAX,
  dataRequestErrors,
  validateDataRequest,
  type DataRequestField,
  type DataRequestKind,
  type DataRequestState,
} from "@/lib/forms/data-request";
import { Button } from "@/components/ui/Button/Button";
import { Checkbox } from "@/components/ui/Checkbox/Checkbox";
import { ChipGroup } from "@/components/ui/ChipGroup/ChipGroup";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import styles from "./DataRequestForm.module.scss";

export interface DataRequestFormLabels {
  kindLabel: string;
  kinds: Record<DataRequestKind, string>;
  fullName: string;
  phone: string;
  email: string;
  emailHint: string;
  details: string;
  detailsHint: string;
  detailsPlaceholder: string;
  consent: string;
  submit: string;
  sending: string;
  successTitle: string;
  successText: string;
}

export interface DataRequestFormProps {
  labels: DataRequestFormLabels;
  action: (prev: DataRequestState, fd: FormData) => Promise<DataRequestState>;
}

const INITIAL: DataRequestState = { status: "idle" };

/** See, correct, delete or object. Checked with the same schema in the browser and on the server. */
export function DataRequestForm({ labels, action }: DataRequestFormProps) {
  const t = useTranslations("form");
  const [state, formAction, pending] = useActionState(action, INITIAL);
  const [kind, setKind] = useState<DataRequestKind>("access");
  const startedAt = useRef(0);
  const [local, setLocal] = useState<Partial<Record<DataRequestField, string>> | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status === "error") summaryRef.current?.focus();
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className={styles.dataRequestSuccess}>
        <SmileLine variant="inline" draw className={styles.dataRequestSmile} />
        <h3 className={styles.dataRequestSuccessTitle}>{labels.successTitle}</h3>
        <p>
          {labels.successText.split("{reference}")[0]}
          <strong dir="ltr">{state.reference}</strong>
          {labels.successText.split("{reference}")[1]}
        </p>
      </div>
    );
  }

  const serverErrors = state.status === "error" ? state.errors : {};
  const errors: Partial<Record<DataRequestField, string>> = local ?? serverErrors;
  const formError = state.status === "error" && !local ? state.formError : undefined;
  const hasErrors = Object.keys(errors).length > 0 || Boolean(formError);

  const message = (field: DataRequestField): string | undefined => {
    const key = errors[field];
    if (!key) return undefined;
    if (key === "tooLong") {
      return t("tooLong", { max: DATA_REQUEST_MAX[field as keyof typeof DATA_REQUEST_MAX] ?? 0 });
    }
    return t(key as "required" | "invalidPhone" | "invalidEmail");
  };

  const clear = (field: DataRequestField) =>
    setLocal((prev) => {
      const base = prev ?? { ...serverErrors };
      if (!base[field]) return prev;
      const next = { ...base };
      delete next[field];
      return next;
    });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("startedAt", String(startedAt.current));
    const parsed = validateDataRequest(fd);
    const fieldErrors = parsed.success ? {} : dataRequestErrors(parsed.error);
    if (Object.keys(fieldErrors).length > 0) {
      setLocal(fieldErrors);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setLocal(null);
    startTransition(() => formAction(fd));
  };

  const ids = (f: string) => `data-request-${f}`;
  const fieldLabel = (f: DataRequestField) => (f === "consent" ? labels.consent : labels[f]);

  return (
    <form className={styles.dataRequestForm} action={formAction} onSubmit={onSubmit} noValidate>
      <div
        ref={summaryRef}
        tabIndex={-1}
        role="alert"
        className={hasErrors ? styles.dataRequestSummary : styles.dataRequestSummaryIsEmpty}
      >
        {formError ? (
          <p>{t(formError)}</p>
        ) : hasErrors ? (
          <>
            <p>{t("errorSummary")}</p>
            <ul role="list" className={styles.dataRequestSummaryList}>
              {DATA_REQUEST_FIELDS.filter((f) => errors[f]).map((f) => (
                <li key={f}>
                  <a href={`#${ids(f)}`} className={styles.dataRequestSummaryLink}>
                    {fieldLabel(f)}: {message(f)}
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      <input type="hidden" name="kind" value={kind} />
      {/* Honeypot: off-screen and skipped by keyboards and screen readers; bots fill it. */}
      <div className={styles.dataRequestTrap} aria-hidden="true">
        <label htmlFor="data-request-website">Website</label>
        <input
          id="data-request-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <ChipGroup
        label={labels.kindLabel}
        tone="dark"
        options={DATA_REQUEST_KINDS.map((k) => ({ value: k, label: labels.kinds[k] }))}
        value={kind}
        onChange={setKind}
      />

      <div className={styles.dataRequestRow}>
        <Field id={ids("fullName")} label={labels.fullName} required error={message("fullName")}>
          {({ describedBy, invalid }) => (
            <Input
              id={ids("fullName")}
              name="fullName"
              autoComplete="name"
              required
              maxLength={DATA_REQUEST_MAX.fullName}
              aria-describedby={describedBy}
              invalid={invalid}
              onChange={() => clear("fullName")}
            />
          )}
        </Field>
        <Field id={ids("phone")} label={labels.phone} required error={message("phone")}>
          {({ describedBy, invalid }) => (
            <Input
              id={ids("phone")}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              required
              aria-describedby={describedBy}
              invalid={invalid}
              onChange={() => clear("phone")}
            />
          )}
        </Field>
      </div>

      <Field
        id={ids("email")}
        label={labels.email}
        hint={labels.emailHint}
        error={message("email")}
      >
        {({ describedBy, invalid }) => (
          <Input
            id={ids("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            maxLength={DATA_REQUEST_MAX.email}
            aria-describedby={describedBy}
            invalid={invalid}
            onChange={() => clear("email")}
          />
        )}
      </Field>

      <Field
        id={ids("details")}
        label={labels.details}
        hint={labels.detailsHint}
        error={message("details")}
      >
        {({ describedBy, invalid }) => (
          <Textarea
            id={ids("details")}
            name="details"
            rows={4}
            maxLength={DATA_REQUEST_MAX.details}
            placeholder={labels.detailsPlaceholder}
            aria-describedby={describedBy}
            invalid={invalid}
            counterLabel={(left) => t("charsLeft", { count: left })}
            onChange={() => clear("details")}
          />
        )}
      </Field>

      <div className={styles.dataRequestConsent}>
        <Checkbox
          id={ids("consent")}
          name="consent"
          required
          invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? `${ids("consent")}-error` : undefined}
          onChange={() => clear("consent")}
          label={labels.consent}
        />
        {errors.consent ? (
          <p className={styles.dataRequestError} id={`${ids("consent")}-error`}>
            {message("consent")}
          </p>
        ) : null}
      </div>

      <div>
        <Button type="submit" disabled={pending} aria-busy={pending || undefined}>
          {pending ? labels.sending : labels.submit}
        </Button>
      </div>
    </form>
  );
}
