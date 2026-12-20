"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { api, hardNavigate } from "@/lib/admin/client";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Checkbox } from "@/components/ui/Checkbox/Checkbox";
import { Button } from "@/components/ui/Button/Button";
import { Notice } from "../Notice/Notice";
import { AuthHeading } from "../AuthHeading/AuthHeading";
import styles from "./LoginForm.module.scss";

type LoginError =
  | { kind: "wrong"; left: number | null }
  | { kind: "locked" }
  | { kind: "inactive" }
  | { kind: "tooMany" }
  | { kind: "network" };

interface LoginResponse {
  next?: "2fa" | "done" | "setup";
  attemptsLeft?: number;
}

/** Step 1 of sign-in: email and password. The API decides what comes next. */
export function LoginForm() {
  const t = useTranslations("admin.auth");
  const tErr = useTranslations("admin.errors");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<LoginError | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const res = await api<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password, remember },
    });
    if (res.ok && res.data?.next) {
      const target =
        res.data.next === "done" ? "" : res.data.next === "setup" ? "/first-login?step=2" : "/2fa";
      hardNavigate(`/${locale}/admin${target}`);
      return;
    }
    setBusy(false);
    setPassword("");
    if (res.status === 423) setError({ kind: "locked" });
    else if (res.status === 429) setError({ kind: "tooMany" });
    else if (res.error === "inactive") setError({ kind: "inactive" });
    else if (res.status === 0 || res.status >= 500) setError({ kind: "network" });
    else setError({ kind: "wrong", left: res.data?.attemptsLeft ?? null });
  }

  const message =
    error?.kind === "locked"
      ? t("locked")
      : error?.kind === "inactive"
        ? t("inactive")
        : error?.kind === "tooMany"
          ? t("tooMany")
          : error?.kind === "network"
            ? tErr("network")
            : error?.kind === "wrong"
              ? error.left === null
                ? t("wrongCredentialsPlain")
                : t("wrongCredentials", { left: error.left })
              : null;

  return (
    <>
      <AuthHeading title={t("loginTitle")} word={t("loginWord")} lead={t("loginLead")} />
      <form className={styles.loginForm} onSubmit={submit} noValidate>
        {message ? (
          <Notice
            tone={error?.kind === "locked" || error?.kind === "tooMany" ? "danger" : "warning"}
            role="alert"
          >
            {message}
          </Notice>
        ) : null}
        <Field id="login-email" label={t("email")}>
          {({ describedBy, invalid }) => (
            <Input
              id="login-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
        <div className={styles.loginFormPassword}>
          <Field id="login-password" label={t("password")}>
            {({ describedBy, invalid }) => (
              <Input
                id="login-password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby={describedBy}
                invalid={invalid}
              />
            )}
          </Field>
          <button
            type="button"
            className={styles.loginFormShow}
            onClick={() => setShow((v) => !v)}
            aria-controls="login-password"
            aria-pressed={show}
          >
            {show ? t("hide") : t("show")}
          </button>
        </div>
        <Checkbox
          id="login-remember"
          label={t("remember")}
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />
        <Button
          type="submit"
          size="lg"
          block
          loading={busy}
          disabled={busy || error?.kind === "locked"}
        >
          {busy ? t("signingIn") : t("signIn")}
        </Button>
        <p className={styles.loginFormHelp}>{t("forgot")}</p>
      </form>
    </>
  );
}
