"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import {
  onConsentChange,
  onOpenCookieSettings,
  readConsent,
  writeConsent,
} from "@/lib/security/consent";
import { Button } from "@/components/ui/Button/Button";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import styles from "./CookieBanner.module.scss";

// The cookie string is stable between reads, so it is a safe external-store snapshot.
const snapshot = () => document.cookie;
const serverSnapshot = () => null;

/**
 * Shown until the visitor chooses. Both choices are equally easy (one click each);
 * nothing optional loads before "Allow". Reopened from the footer.
 */
export function CookieBanner() {
  const t = useTranslations("cookies");
  const cookies = useSyncExternalStore(onConsentChange, snapshot, serverSnapshot);
  const [reopened, setReopened] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const titleId = useId();

  useEffect(
    () =>
      onOpenCookieSettings(() => {
        setAnalytics(readConsent()?.analytics ?? false);
        setSettings(true);
        setReopened(true);
      }),
    [],
  );

  if (cookies === null) return null;
  const decided = readConsent() !== null;
  if (decided && !reopened) return null;

  const choose = (allow: boolean) => {
    writeConsent({ analytics: allow });
    setReopened(false);
    setSettings(false);
  };

  return (
    <section className={styles.cookieBanner} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.cookieBannerTitle}>
        {t("title")}
      </h2>
      <p className={styles.cookieBannerText}>
        {t("text")}{" "}
        <Link href="/privacy" className={styles.cookieBannerLink}>
          {t("policy")}
        </Link>
      </p>
      {settings ? (
        <div className={styles.cookieBannerSettings}>
          <Toggle label={t("essential")} hint={t("essentialHint")} checked disabled readOnly />
          <Toggle
            label={t("analytics")}
            hint={t("analyticsHint")}
            checked={analytics}
            onChange={(e) => setAnalytics(e.currentTarget.checked)}
          />
        </div>
      ) : null}
      <div className={styles.cookieBannerActions}>
        {settings ? (
          <Button onClick={() => choose(analytics)}>{t("save")}</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={() => choose(false)}>
              {t("reject")}
            </Button>
            <Button variant="secondary" onClick={() => choose(true)}>
              {t("accept")}
            </Button>
            <Button variant="quiet" onClick={() => setSettings(true)}>
              {t("settings")}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
