"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { inviteInputSchema } from "@template-dental/shared/schemas/admin";
import { api } from "@/lib/admin/client";
import { Button } from "@/components/ui/Button/Button";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Select } from "@/components/ui/Select/Select";
import { Dialog } from "../Dialog/Dialog";
import { Notice } from "../Notice/Notice";
import styles from "./TeamBoard.module.scss";

type Errors = Partial<Record<"name" | "email" | "form", string>>;

/** Creates an account and shows the 72-hour first-login link to pass on. */
export function InviteDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const t = useTranslations("admin.team.invite");
  const tA = useTranslations("admin.actions");
  const [form, setForm] = useState({ name: "", email: "", role: "reception", title: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = inviteInputSchema.safeParse({ ...form, title: form.title || undefined });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email") next[key] = t(`error.${key}`);
      }
      setErrors(next);
      return;
    }
    setBusy(true);
    const res = await api<{ inviteLink: string }>("/admin/team/invite", {
      method: "POST",
      body: parsed.data,
    });
    setBusy(false);
    if (res.ok && res.data) {
      setLink(res.data.inviteLink);
      onDone();
    } else setErrors({ form: res.status === 409 ? t("error.taken") : tA("failed") });
  }

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link).catch(() => undefined);
    setCopied(true);
  }

  const set =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const v = e.target.value;
      setForm((prev) => ({ ...prev, [key]: v }));
      setErrors({});
    };

  return (
    <Dialog
      title={link ? t("sentTitle") : t("title")}
      lead={link ? t("sentLead") : t("lead")}
      closeLabel={tA("close")}
      onClose={onClose}
    >
      {link ? (
        <div className={styles.teamInvite}>
          <Input
            readOnly
            value={link}
            aria-label={t("link")}
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className={styles.teamInviteActions}>
            <Button type="button" variant="secondary" onClick={() => void copy()}>
              {copied ? t("copied") : t("copy")}
            </Button>
            <Button type="button" variant="strong" onClick={onClose}>
              {tA("close")}
            </Button>
          </div>
        </div>
      ) : (
        <form className={styles.teamInvite} onSubmit={submit} noValidate>
          {errors.form ? (
            <Notice tone="warning" role="alert">
              {errors.form}
            </Notice>
          ) : null}
          <Field id="invite-name" label={t("name")} error={errors.name}>
            {({ describedBy, invalid }) => (
              <Input
                id="invite-name"
                autoComplete="off"
                value={form.name}
                onChange={set("name")}
                aria-describedby={describedBy}
                invalid={invalid}
              />
            )}
          </Field>
          <Field id="invite-email" label={t("email")} error={errors.email}>
            {({ describedBy, invalid }) => (
              <Input
                id="invite-email"
                type="email"
                autoComplete="off"
                value={form.email}
                onChange={set("email")}
                aria-describedby={describedBy}
                invalid={invalid}
              />
            )}
          </Field>
          <Field id="invite-role" label={t("role")} hint={t("roleHint")}>
            {({ describedBy }) => (
              <Select
                id="invite-role"
                value={form.role}
                onChange={set("role")}
                aria-describedby={describedBy}
                options={[
                  { value: "reception", label: t("roles.reception") },
                  { value: "practitioner", label: t("roles.practitioner") },
                ]}
              />
            )}
          </Field>
          <Field id="invite-title" label={t("jobTitle")} hint={t("jobTitleHint")}>
            {({ describedBy }) => (
              <Input
                id="invite-title"
                value={form.title}
                maxLength={60}
                onChange={set("title")}
                aria-describedby={describedBy}
              />
            )}
          </Field>
          <div className={styles.teamInviteActions}>
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button type="submit" variant="strong" loading={busy} disabled={busy}>
              {t("submit")}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
