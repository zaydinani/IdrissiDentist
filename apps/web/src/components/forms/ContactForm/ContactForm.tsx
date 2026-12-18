"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import type { ContactTopic } from "@/lib/data/schemas/forms";
import {
  CONTACT_FIELDS,
  CONTACT_MAX,
  contactErrors,
  validateContact,
  type ContactField,
  type ContactState,
} from "@/lib/forms/contact";
import { Button } from "@/components/ui/Button/Button";
import { Checkbox } from "@/components/ui/Checkbox/Checkbox";
import { ChipGroup } from "@/components/ui/ChipGroup/ChipGroup";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import styles from "./ContactForm.module.scss";

export interface ContactFormLabels {
  title: string;
  required: string;
  fullName: string;
  fullNamePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  email: string;
  emailHint: string;
  emailPlaceholder: string;
  topic: string;
  topics: Record<ContactTopic, string>;
  message: string;
  messagePlaceholder: string;
  consent: string;
  consentLink: string;
  submit: string;
  sending: string;
  replyNote: string;
}

export interface ContactFormProps {
  locale: string;
  labels: ContactFormLabels;
  action: (prev: ContactState, fd: FormData) => Promise<ContactState>;
}

const TOPICS: readonly ContactTopic[] = [
  "question",
  "appointment",
  "insurance",
  "children",
  "other",
];
const INITIAL: ContactState = { status: "idle" };

/**
 * The contact form. The browser checks it with the same zod schema as the server
 * action before sending; without JavaScript the action still validates everything.
 */
export function ContactForm({ locale, labels, action }: ContactFormProps) {
  const t = useTranslations("form");
  const [state, formAction, pending] = useActionState(action, INITIAL);
  const [topic, setTopic] = useState<ContactTopic>("question");
  // Set after mount: the page is static, so a server timestamp would be the build time.
  // Kept out of the DOM: React would put a hidden input back to its default on re-render.
  const startedAt = useRef(0);
  const [local, setLocal] = useState<Partial<Record<ContactField, string>> | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const serverErrors = state.status === "error" ? state.errors : {};
  const errors: Partial<Record<ContactField, string>> = local ?? serverErrors;
  const formError = state.status === "error" && !local ? state.formError : undefined;
  const hasErrors = Object.keys(errors).length > 0 || Boolean(formError);

  useEffect(() => {
    if (state.status === "error") summaryRef.current?.focus();
  }, [state]);

  const message = (field: ContactField): string | undefined => {
    const key = errors[field];
    if (!key) return undefined;
    if (key === "tooLong") {
      const max = CONTACT_MAX[field as keyof typeof CONTACT_MAX] ?? 0;
      return t("tooLong", { max });
    }
    return t(key as "required" | "invalidPhone" | "invalidEmail");
  };

  const clear = (field: ContactField) =>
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
    const parsed = validateContact(fd);
    // Only stop for what a person can fix; honeypot and timing are the server's call.
    const fieldErrors = parsed.success ? {} : contactErrors(parsed.error);
    if (Object.keys(fieldErrors).length > 0) {
      setLocal(fieldErrors);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setLocal(null);
    // Called by hand (not through the form's action) so React doesn't clear the fields.
    startTransition(() => formAction(fd));
  };

  const ids = (f: string) => `contact-${f}`;

  return (
    <form
      className={styles.contactForm}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="contact-form-title"
    >
      <div className={styles.contactFormHead}>
        <h2 id="contact-form-title" className={styles.contactFormTitle}>
          {labels.title}
        </h2>
        <p className={styles.contactFormNote}>{labels.required}</p>
      </div>

      <div
        ref={summaryRef}
        tabIndex={-1}
        role="alert"
        className={hasErrors ? styles.contactFormSummary : styles.contactFormSummaryIsEmpty}
      >
        {formError ? (
          <p>{t(formError)}</p>
        ) : hasErrors ? (
          <>
            <p>{t("errorSummary")}</p>
            <ul role="list" className={styles.contactFormSummaryList}>
              {CONTACT_FIELDS.filter((f) => errors[f]).map((f) => (
                <li key={f}>
                  <a href={`#${ids(f)}`} className={styles.contactFormSummaryLink}>
                    {f === "consent" ? labels.consentLink : labels[f]}: {message(f)}
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="topic" value={topic} />
      {/* Honeypot: off-screen and skipped by keyboards and screen readers; bots fill it. */}
      <div className={styles.contactFormTrap} aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.contactFormRow}>
        <Field id={ids("fullName")} label={labels.fullName} required error={message("fullName")}>
          {({ describedBy, invalid }) => (
            <Input
              id={ids("fullName")}
              name="fullName"
              autoComplete="name"
              required
              maxLength={CONTACT_MAX.fullName}
              placeholder={labels.fullNamePlaceholder}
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
              placeholder={labels.phonePlaceholder}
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
            maxLength={CONTACT_MAX.email}
            placeholder={labels.emailPlaceholder}
            aria-describedby={describedBy}
            invalid={invalid}
            onChange={() => clear("email")}
          />
        )}
      </Field>

      <div className={styles.contactFormTopic}>
        <p className={styles.contactFormLabel} aria-hidden="true">
          {labels.topic}
        </p>
        <ChipGroup
          label={labels.topic}
          options={TOPICS.map((id) => ({ value: id, label: labels.topics[id] }))}
          value={topic}
          onChange={setTopic}
        />
      </div>

      <Field id={ids("message")} label={labels.message} required error={message("message")}>
        {({ describedBy, invalid }) => (
          <Textarea
            id={ids("message")}
            name="message"
            rows={5}
            required
            maxLength={CONTACT_MAX.message}
            placeholder={labels.messagePlaceholder}
            aria-describedby={describedBy}
            invalid={invalid}
            counterLabel={(left) => t("charsLeft", { count: left })}
            onChange={() => clear("message")}
          />
        )}
      </Field>

      <div className={styles.contactFormConsent}>
        <Checkbox
          id={ids("consent")}
          name="consent"
          required
          invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? `${ids("consent")}-error` : undefined}
          onChange={() => clear("consent")}
          label={
            <>
              {labels.consent}{" "}
              <Link href="/privacy" className={styles.contactFormLink}>
                {labels.consentLink}
              </Link>
            </>
          }
        />
        {errors.consent ? (
          <p className={styles.contactFormError} id={`${ids("consent")}-error`}>
            {message("consent")}
          </p>
        ) : null}
      </div>

      <div className={styles.contactFormActions}>
        <Button type="submit" disabled={pending} aria-busy={pending || undefined}>
          {pending ? labels.sending : labels.submit}
        </Button>
        <p className={styles.contactFormNote}>{labels.replyNote}</p>
      </div>
    </form>
  );
}
