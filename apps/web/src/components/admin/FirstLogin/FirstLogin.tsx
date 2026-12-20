"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { passwordChecks, passwordStrength } from "@template-dental/shared/password";
import { brand } from "@/brand.config";
import { api, hardNavigate } from "@/lib/admin/client";
import { Button } from "@/components/ui/Button/Button";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { AuthHeading } from "../AuthHeading/AuthHeading";
import { CodeInput } from "../CodeInput/CodeInput";
import { Notice } from "../Notice/Notice";
import { PasswordMeter } from "../PasswordMeter/PasswordMeter";
import styles from "./FirstLogin.module.scss";

export interface FirstLoginProps {
  stage: "password" | "setup" | "missing" | "gone";
  name: string;
  token: string | null;
  invitedBy: string | null;
  email?: string;
}

interface Enrollment {
  qrSvg: string;
  secret: string;
}

/** Invite link → own password → authenticator setup → backup codes shown once. */
export function FirstLogin({ stage: initial, name, token, invitedBy, email }: FirstLoginProps) {
  const t = useTranslations("admin.auth");
  const [stage, setStage] = useState<FirstLoginProps["stage"] | "codes">(initial);
  const [codes, setCodes] = useState<string[]>([]);

  if (stage === "missing" || stage === "gone") {
    return (
      <>
        <AuthHeading title={t("welcome")} word={name || "…"} />
        <Notice tone="warning" role="alert">
          {stage === "gone" ? t("inviteGone") : t("inviteMissing")}
        </Notice>
      </>
    );
  }

  return (
    <>
      <ol className={styles.firstLoginSteps}>
        <li
          className={clsx(
            styles.firstLoginStep,
            stage === "password" && styles.firstLoginStepIsCurrent,
          )}
          aria-current={stage === "password" ? "step" : undefined}
        >
          <span className={styles.firstLoginStepNumber}>1</span>
          {t("firstStep1")}
        </li>
        <li className={styles.firstLoginStepLine} aria-hidden="true" />
        <li
          className={clsx(
            styles.firstLoginStep,
            stage !== "password" && styles.firstLoginStepIsCurrent,
          )}
          aria-current={stage !== "password" ? "step" : undefined}
        >
          <span className={styles.firstLoginStepNumber}>2</span>
          {t("firstStep2")}
        </li>
      </ol>
      {stage === "password" && token ? (
        <PasswordStep
          name={name}
          token={token}
          invitedBy={invitedBy}
          email={email ?? ""}
          onDone={() => setStage("setup")}
        />
      ) : null}
      {stage === "setup" ? (
        <SetupStep
          onDone={(list) => {
            setCodes(list);
            setStage("codes");
          }}
        />
      ) : null}
      {stage === "codes" ? <BackupCodes codes={codes} /> : null}
    </>
  );
}

function PasswordStep({
  name,
  token,
  invitedBy,
  email,
  onDone,
}: {
  name: string;
  token: string;
  invitedBy: string | null;
  email: string;
  onDone: () => void;
}) {
  const t = useTranslations("admin.auth");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checks = passwordChecks(password, { email, clinicName: brand.name });
  const strength = passwordStrength(checks, password.length);
  const acceptable = checks.length && checks.notCommon && checks.notPersonal;
  const differs = confirm.length > 0 && confirm !== password;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!acceptable || confirm !== password) return;
    setBusy(true);
    setError(null);
    const res = await api("/auth/first-login", {
      method: "POST",
      body: { token, password, confirm },
    });
    setBusy(false);
    if (res.ok) onDone();
    else if (res.status === 410) setError(t("inviteGone"));
    else setError(res.error === "passwordsDiffer" ? t("passwordsDiffer") : t("weakPassword"));
  }

  return (
    <>
      <AuthHeading
        title={t("welcome")}
        word={`${name.split(" ")[0] ?? name}.`}
        lead={
          invitedBy
            ? t("firstLead", { owner: invitedBy.replace(/^Dr\. (\S+) /, "Dr. ") })
            : t("firstLeadNoOwner")
        }
      />
      <form className={styles.firstLoginForm} onSubmit={submit} noValidate>
        {error ? (
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        ) : null}
        <Field id="new-password" label={t("newPassword")}>
          {({ describedBy }) => (
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={describedBy}
            />
          )}
        </Field>
        <PasswordMeter
          empty={password.length === 0}
          strength={strength}
          label={t("strengthLabel")}
          strengthLabel={acceptable ? t(strength >= 4 ? "strength3" : "strength2") : t("strength0")}
          checks={checks}
          checkLabels={{
            notPersonal: t("checkPersonal"),
            notCommon: t("checkCommon"),
            length: t("checkLength", { count: password.length }),
          }}
        />
        <Field
          id="confirm-password"
          label={t("again")}
          error={differs ? t("passwordsDiffer") : undefined}
        >
          {({ describedBy, invalid }) => (
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
        <Button
          type="submit"
          size="lg"
          block
          loading={busy}
          disabled={!acceptable || confirm !== password || busy}
        >
          {t("continue")}
        </Button>
      </form>
    </>
  );
}

function SetupStep({ onDone }: { onDone: (codes: string[]) => void }) {
  const t = useTranslations("admin.auth");
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [failed, setFailed] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api<Enrollment>("/auth/2fa/setup", { method: "POST" }).then((res) => {
      if (res.ok && res.data) setEnrollment(res.data);
      else setFailed(true);
    });
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length !== 6) return;
    setBusy(true);
    setError(null);
    const res = await api<{ backupCodes: string[] }>("/auth/2fa/setup/confirm", {
      method: "POST",
      body: { code },
    });
    setBusy(false);
    if (res.ok && res.data) onDone(res.data.backupCodes);
    else {
      setCode("");
      setError(t("wrongCode"));
    }
  }

  return (
    <>
      <AuthHeading title={t("setupTitle")} word={t("setupWord")} lead={t("setupLead")} />
      {failed ? (
        <Notice tone="warning" role="alert">
          {t("expired")}
        </Notice>
      ) : null}
      <div className={styles.firstLoginQr}>
        {enrollment ? (
          // The SVG comes from our own API; as an <img> data URL it cannot run scripts.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={styles.firstLoginQrImage}
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(enrollment.qrSvg)}`}
            alt={t("qrAlt")}
            width={176}
            height={176}
          />
        ) : (
          <Skeleton shape="block" className={styles.firstLoginQrImage} />
        )}
        {enrollment ? (
          <p className={styles.firstLoginKey}>
            {t("manual")}{" "}
            <code className={styles.firstLoginKeyCode} dir="ltr">
              {enrollment.secret}
            </code>
          </p>
        ) : null}
      </div>
      <form className={styles.firstLoginForm} onSubmit={submit} noValidate>
        {error ? (
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        ) : null}
        <CodeInput
          idPrefix="setup"
          value={code}
          onChange={setCode}
          label={t("codeGroup")}
          digitLabel={(n) => t("codeDigit", { n })}
          invalid={Boolean(error)}
          disabled={!enrollment || busy}
        />
        <Button type="submit" size="lg" block loading={busy} disabled={code.length !== 6 || busy}>
          {t("confirmSetup")}
        </Button>
      </form>
    </>
  );
}

function BackupCodes({ codes }: { codes: string[] }) {
  const t = useTranslations("admin.auth");
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  return (
    <>
      <AuthHeading title={t("backupTitle")} word={t("backupWord")} lead={t("backupLead")} />
      <ol className={styles.firstLoginCodes} dir="ltr">
        {codes.map((c) => (
          <li key={c} className={styles.firstLoginCode}>
            {c}
          </li>
        ))}
      </ol>
      <div className={styles.firstLoginActions}>
        <Button
          variant="secondary"
          onClick={() => {
            void navigator.clipboard?.writeText(codes.join("\n")).then(() => setCopied(true));
          }}
        >
          {copied ? t("copied") : t("copy")}
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          {t("print")}
        </Button>
      </div>
      <Button
        size="lg"
        block
        onClick={() => {
          hardNavigate(`/${locale}/admin`);
        }}
      >
        {t("openDashboard")}
      </Button>
    </>
  );
}
