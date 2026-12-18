import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { pageMetadata } from "@/lib/seo/metadata";
import { faqJsonLd } from "@/lib/seo/jsonld";
import { whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs/Breadcrumbs";
import { CtaBand } from "@/components/sections/CtaBand/CtaBand";
import { FaqBrowser } from "@/components/sections/FaqBrowser/FaqBrowser";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/faq", ...getContent(locale).faq.meta });
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { faq: f } = getContent(locale);
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const whatsapp = whatsappHref(brand.contact.whatsapp);

  return (
    <>
      <JsonLd data={faqJsonLd(f.groups.flatMap((g) => g.items))} />
      <Section spacing="none" className={styles.faqTop}>
        <Breadcrumbs
          locale={locale}
          items={[{ label: tNav("home"), href: "/" }, { label: tNav("faq") }]}
        />
        <FaqBrowser
          className={styles.faqBrowser}
          groups={f.groups}
          ask={whatsapp}
          intro={f.intro}
          heading={<Heading level={1} size="displayXl" headline={f.headline} reveal />}
          labels={{
            all: f.all,
            topics: f.categoriesLabel,
            search: f.searchLabel,
            placeholder: f.searchPlaceholder,
            empty: f.empty,
            emptyAction: f.emptyAction,
          }}
        />
      </Section>

      <CtaBand id="faq-cta" tone="ink" layout="split" headline={f.cta.headline} text={f.cta.text}>
        <Button href={whatsapp}>{f.cta.whatsapp}</Button>
        <Button href="/contact" variant="secondary">
          {f.cta.contact}
        </Button>
      </CtaBand>
    </>
  );
}
