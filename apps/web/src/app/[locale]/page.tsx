import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { Section } from "@/components/layout/Section/Section";
import { Button } from "@/components/ui/Button/Button";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { Wordmark } from "@/components/ui/Wordmark/Wordmark";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const { home } = getContent(locale);
  return { title: { absolute: home.title }, description: home.description };
}

/** Holding page until step 5 builds the real home. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { home } = getContent(locale);
  const t = await getTranslations({ locale, namespace: "home" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <Section tone="ink" spacing="lg">
      <div className={styles.homeHolding}>
        <Wordmark />
        <Eyebrow>{home.hero.eyebrow}</Eyebrow>
        <Heading level={1} size="display" headline={home.hero.headline} smile />
        <p className={styles.homeIntro}>{home.hero.intro}</p>
        <div className={styles.homeActions}>
          <Button href="/book">{tCommon("bookVisit")}</Button>
          <Button href="/kit" variant="secondary">
            {t("kitLink")}
          </Button>
        </div>
        <p className={styles.homeNote}>{t("placeholderNote")}</p>
      </div>
    </Section>
  );
}
