import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { Link } from "@/lib/i18n/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { Section } from "@/components/layout/Section/Section";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { FactGrid } from "@/components/ui/FactGrid/FactGrid";
import { Icon } from "@/components/ui/Icon/Icon";
import { InfoRows } from "@/components/ui/InfoRows/InfoRows";
import { TemplateNotice } from "@/components/ui/TemplateNotice/TemplateNotice";
import styles from "./page.module.scss";
import { ScrollProgress } from "@/components/layout/ScrollProgress/ScrollProgress";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/legal">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/legal", ...getContent(locale).legal.meta });
}

export default async function LegalPage({ params }: PageProps<"/[locale]/legal">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { legal: c } = getContent(locale);
  const [tNav, tFooter] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "footer" }),
  ]);

  // English anchors in every language, like the slugs.
  const sections = [
    { id: "legal-notice", title: c.notice01.title },
    { id: "terms-of-use", title: c.terms.title },
    { id: "booking-terms", title: c.booking.title },
    { id: "accessibility", title: c.accessibility.title },
  ];
  const num = (i: number) => String(i + 1).padStart(2, "0");
  const head = (i: number) => {
    const s = sections[i]!;
    return (
      <header className={styles.legalSectionHead}>
        <span className={styles.legalNumber} aria-hidden="true">
          {num(i)}
        </span>
        <h2 id={`${s.id}-title`} className={styles.legalTitle}>
          {s.title}
        </h2>
      </header>
    );
  };

  return (
    <>
      <ScrollProgress />
      <PageHero
        locale={locale}
        breadcrumbs={[{ label: tNav("home"), href: "/" }, { label: tFooter("legal") }]}
        headline={c.headline}
        size="displayXl"
        aside={<p className={styles.legalUpdated}>{c.updated}</p>}
      />
      {brand.features.showTemplateNotices && (
        <Section spacing="none">
          <TemplateNotice label={c.notice.label} className={styles.legalNotice}>
            {c.notice.text}
          </TemplateNotice>
        </Section>
      )}

      <Section spacing="none" className={styles.legalBody}>
        <div className={styles.legalGrid}>
          <nav className={styles.legalToc} aria-labelledby="legal-toc-title">
            <p id="legal-toc-title" className={styles.legalTocTitle}>
              {c.tocLabel}
            </p>
            <ol role="list" className={styles.legalTocList}>
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={styles.legalTocLink}>
                    <span className={styles.legalTocNumber} aria-hidden="true">
                      {num(i)}
                    </span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
            <Link href="/privacy" className={styles.legalTocMore}>
              {c.privacyLink}
              <Icon icon={ArrowRight} size="sm" flipInRtl />
            </Link>
          </nav>

          <div className={styles.legalContent}>
            <section
              id="legal-notice"
              aria-labelledby="legal-notice-title"
              className={styles.legalSection}
            >
              {head(0)}
              <InfoRows rows={c.notice01.rows} />
              <p className={styles.legalNote}>{c.notice01.note}</p>
            </section>

            <section
              id="terms-of-use"
              aria-labelledby="terms-of-use-title"
              className={styles.legalSection}
            >
              {head(1)}
              <p className={styles.legalText}>{c.terms.intro}</p>
              <ol className={styles.legalList}>
                {c.terms.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            </section>

            <section
              id="booking-terms"
              aria-labelledby="booking-terms-title"
              className={styles.legalSection}
            >
              {head(2)}
              <FactGrid items={c.booking.cards} columns={2} tone="surface" />
              <p className={styles.legalNote}>{c.booking.note}</p>
            </section>

            <section
              id="accessibility"
              aria-labelledby="accessibility-title"
              className={styles.legalSection}
            >
              {head(3)}
              <p className={styles.legalText}>{c.accessibility.text}</p>
              <p className={styles.legalNote}>{c.accessibility.note}</p>
            </section>
          </div>
        </div>
      </Section>
    </>
  );
}
