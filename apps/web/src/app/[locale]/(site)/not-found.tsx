import { getTranslations } from "next-intl/server";
import { brand } from "@/brand.config";
import { bookHref } from "@/lib/data/page-data";
import { formatPhone, telHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { Button } from "@/components/ui/Button/Button";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./status-page.module.scss";

/** Localized 404: the smile line upside down (same path, flipped), quick links and the phone. */
export default async function NotFound() {
  const [t, tCommon] = await Promise.all([getTranslations("notFound"), getTranslations("common")]);
  const phone = formatPhone(brand.contact.phone);
  return (
    <Section spacing="lg">
      <div className={styles.statusPage}>
        <p className={styles.statusPageCode} aria-hidden="true">
          4<span className={styles.statusPageCodeAccent}>0</span>4
        </p>
        <SmileLine variant="inline" mirrored draw flipOnHover className={styles.statusPageSmile} />
        <h1 className={styles.statusPageTitle}>
          {t.rich("title", {
            accent: (chunks) => <em className={styles.statusPageAccent}>{chunks}</em>,
          })}
        </h1>
        <p className={styles.statusPageBody}>{t("body")}</p>
        <nav aria-label={t("home")} className={styles.statusPageActions}>
          <Button href="/" variant="strong">
            {t("home")}
          </Button>
          <Button href={bookHref()}>{tCommon("bookVisit")}</Button>
          <Button href="/care" variant="secondary">
            {t("care")}
          </Button>
          <Button href="/contact" variant="secondary">
            {t("contact")}
          </Button>
        </nav>
        <p className={styles.statusPageCall}>
          {t("toothache")}{" "}
          <a href={telHref(brand.contact.phone)} className={styles.statusPageCallLink}>
            {t("call", { phone })}
          </a>
        </p>
      </div>
    </Section>
  );
}
