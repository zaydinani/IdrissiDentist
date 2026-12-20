"use client";

import { useTranslations } from "next-intl";
import { brand } from "@/brand.config";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { Button } from "@/components/ui/Button/Button";
import styles from "./status-page.module.scss";

/**
 * 500 inside the layout. It uses only UI messages and the brand config, never page
 * content or the repository, so it still renders when those are what failed.
 */
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("error");
  const phone = formatPhone(brand.contact.phone);
  return (
    <Section spacing="lg">
      <div className={styles.errorPage}>
        <div className={styles.errorPageText}>
          <p className={styles.errorPageEyebrow}>{t("eyebrow")}</p>
          <h1 className={styles.errorPageTitle}>
            {t.rich("title", {
              accent: (chunks) => <em className={styles.statusPageAccent}>{chunks}</em>,
            })}
          </h1>
          <p className={styles.errorPageBody}>{t("body")}</p>
          <div className={styles.errorPageActions}>
            <Button variant="strong" onClick={reset}>
              {t("retry")}
            </Button>
            <Button href="/" variant="secondary">
              {t("home")}
            </Button>
          </div>
        </div>
        <aside
          className={styles.errorPageCard}
          data-scheme="ink"
          aria-labelledby="error-card-title"
        >
          <p id="error-card-title" className={styles.errorPageCardEyebrow}>
            {t("cardEyebrow")}
          </p>
          <p className={styles.errorPageCardText}>{t("cardText")}</p>
          <Button href={telHref(brand.contact.phone)} block>
            <span dir="ltr">{t("call", { phone })}</span>
          </Button>
          <Button href={whatsappHref(brand.contact.whatsapp)} variant="secondary" block>
            {t("whatsapp")}
          </Button>
        </aside>
      </div>
    </Section>
  );
}
