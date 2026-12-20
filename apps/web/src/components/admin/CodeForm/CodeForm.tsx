"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { api, hardNavigate } from "@/lib/admin/client";
import { Button } from "@/components/ui/Button/Button";
import { Checkbox } from "@/components/ui/Checkbox/Checkbox";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Icon } from "@/components/ui/Icon/Icon";
import { AuthHeading } from "../AuthHeading/AuthHeading";
import { CodeInput } from "../CodeInput/CodeInput";
import { Notice } from "../Notice/Notice";
import styles from "./CodeForm.module.scss";

/** Step 2 of sign-in: the authenticator code (or one backup code). */
export function CodeForm() {
  const t = useTranslations("admin.auth");
  const tErr = useTranslations("admin.errors");
  const locale = useLocale();
  const [code, setCode] = useState("");
  const [backup, setBackup] = useState(false);
  const [trust, setTrust] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = backup ? code.replace(/[^a-z0-9]/gi, "").length === 8 : code.length === 6;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    const res = await api<{ next: string }>("/auth/2fa", {
      method: "POST",
      body: { code, trustDevice: trust },
    });
    if (res.ok) {
      hardNavigate(`/${locale}/admin`);
      return;
    }
    setBusy(false);
    setCode("");
    if (res.status === 401 && res.error === "notSignedIn") setError(t("expired"));
    else if (res.status === 423) setError(t("locked"));
    else if (res.status === 429) setError(t("tooMany"));
    else if (res.status === 0 || res.status >= 500) setError(tErr("network"));
    else setError(t("wrongCode"));
  }

  return (
    <>
      <a className={styles.codeFormBack} href={`/${locale}/admin/login`}>
        <Icon icon={ArrowLeft} size="sm" className={styles.codeFormBackIcon} />
        <span>{t("backLink")}</span>
      </a>
      <AuthHeading
        eyebrow={t("step2of2")}
        title={t("codeTitle")}
        word={t("codeWord")}
        lead={t.rich("codeLead", { b: (chunks) => <b>{chunks}</b> })}
      />
      <form className={styles.codeForm} onSubmit={submit} noValidate>
        {error ? (
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        ) : null}
        {backup ? (
          <Field id="backup-code" label={t("backupLabel")}>
            {({ describedBy, invalid }) => (
              <Input
                id="backup-code"
                autoComplete="one-time-code"
                spellCheck={false}
                value={code}
                onChange={(e) => setCode(e.target.value.trim().toLowerCase())}
                aria-describedby={describedBy}
                invalid={invalid || Boolean(error)}
                dir="ltr"
              />
            )}
          </Field>
        ) : (
          <>
            <CodeInput
              idPrefix="totp"
              value={code}
              onChange={setCode}
              label={t("codeGroup")}
              digitLabel={(n) => t("codeDigit", { n })}
              invalid={Boolean(error)}
              disabled={busy}
              autoFocus
            />
            <p className={styles.codeFormHint}>{t("codeHint")}</p>
          </>
        )}
        <Checkbox
          id="trust-device"
          label={t("trust")}
          checked={trust}
          onChange={(e) => setTrust(e.target.checked)}
        />
        <Button type="submit" size="lg" block loading={busy} disabled={!ready || busy}>
          {busy ? t("verifying") : t("verify")}
        </Button>
        <button
          type="button"
          className={styles.codeFormSwitch}
          onClick={() => {
            setBackup((v) => !v);
            setCode("");
            setError(null);
          }}
        >
          {backup ? t("useApp") : t("useBackup")}
        </button>
        <Notice tone="info">{t.rich("lostPhone", { b: (chunks) => <b>{chunks}</b> })}</Notice>
      </form>
    </>
  );
}
