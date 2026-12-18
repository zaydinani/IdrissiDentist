"use client";

import { useTranslations } from "next-intl";
import { brand } from "@/brand.config";
import { telHref, whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { Button } from "@/components/ui/Button/Button";
import styles from "./status-page.module.scss";

/** 500 inside the layout: calm apology, phone and WhatsApp stay reachable. */
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("error");
  const tCommon = useTranslations("common");
  return (
    <Section spacing="lg">
      <div className={styles.statusPage}>
        <h1 className={styles.statusPageTitle}>{t("title")}</h1>
        <p className={styles.statusPageBody}>{t("body")}</p>
        <div className={styles.statusPageActions}>
          <Button onClick={reset}>{t("retry")}</Button>
          <Button href={telHref(brand.contact.phone)} variant="secondary">
            {tCommon("callClinic")}
          </Button>
          <Button href={whatsappHref(brand.contact.whatsapp)} variant="ghost">
            {tCommon("whatsapp")}
          </Button>
        </div>
      </div>
    </Section>
  );
}
