import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { pageMetadata } from "@/lib/seo/metadata";
import { Section } from "@/components/layout/Section/Section";
import { DataRequestForm } from "@/components/forms/DataRequestForm/DataRequestForm";
import { CookieTable } from "@/components/sections/CookieTable/CookieTable";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { FactGrid } from "@/components/ui/FactGrid/FactGrid";
import { Heading } from "@/components/ui/Heading/Heading";
import { TemplateNotice } from "@/components/ui/TemplateNotice/TemplateNotice";
import { sendDataRequest } from "./actions";
import styles from "./page.module.scss";
import { ScrollProgress } from "@/components/layout/ScrollProgress/ScrollProgress";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/privacy", ...getContent(locale).privacy.meta });
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { privacy: c } = getContent(locale);
  const [tNav, tFooter] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "footer" }),
  ]);
  const r = c.request;

  return (
    <>
      <ScrollProgress />
      <PageHero
        locale={locale}
        breadcrumbs={[{ label: tNav("home"), href: "/" }, { label: tFooter("privacy") }]}
        headline={c.headline}
        size="displayXl"
        aside={<p className={styles.privacySide}>{c.side}</p>}
      />
      {brand.features.showTemplateNotices && (
        <Section spacing="none">
          <TemplateNotice label={c.notice.label} className={styles.privacyNotice}>
            {c.notice.text}
          </TemplateNotice>
        </Section>
      )}

      <Section spacing="none" className={styles.privacyCards}>
        <FactGrid items={c.cards} columns={3} tone="split" italicTitles headingLevel={2} />
      </Section>

      <Section spacing="none" className={styles.privacyCookies}>
        <CookieTable {...c.cookies} />
      </Section>

      <Section spacing="none" className={styles.privacyRequestSection}>
        <div id="data-request" className={styles.privacyRequest} data-scheme="ink">
          <div className={styles.privacyRequestIntro}>
            <Eyebrow>{r.eyebrow}</Eyebrow>
            <Heading level={2} size="h1" headline={r.headline} id="data-request-title" />
            <p className={styles.privacyRequestText}>{r.text}</p>
          </div>
          <DataRequestForm
            labels={{
              kindLabel: r.kindLabel,
              kinds: r.kinds,
              fullName: r.fullName,
              phone: r.phone,
              email: r.email,
              emailHint: r.emailHint,
              details: r.details,
              detailsHint: r.detailsHint,
              detailsPlaceholder: r.detailsPlaceholder,
              consent: r.consent,
              submit: r.submit,
              sending: r.sending,
              successTitle: r.successTitle,
              successText: r.successText,
            }}
            action={sendDataRequest}
          />
        </div>
      </Section>
    </>
  );
}
