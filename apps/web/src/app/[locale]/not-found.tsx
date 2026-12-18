import { getTranslations } from "next-intl/server";
import { Section } from "@/components/layout/Section/Section";
import { Button } from "@/components/ui/Button/Button";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./status-page.module.scss";

/** Localized 404 (full design in the pages phase). */
export default async function NotFound() {
  const t = await getTranslations("notFound");
  const tCommon = await getTranslations("common");
  return (
    <Section spacing="lg">
      <div className={styles.statusPage}>
        <p className={styles.statusPageCode} aria-hidden="true">
          404
        </p>
        <SmileLine variant="divider" mirrored />
        <h1 className={styles.statusPageTitle}>{t("title")}</h1>
        <p className={styles.statusPageBody}>{t("body")}</p>
        <div className={styles.statusPageActions}>
          <Button href="/">{t("home")}</Button>
          <Button href="/book" variant="secondary">
            {tCommon("bookVisit")}
          </Button>
        </div>
      </div>
    </Section>
  );
}
