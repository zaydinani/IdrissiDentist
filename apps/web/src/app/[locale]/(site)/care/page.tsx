import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import type { CareCategory } from "@/lib/data/content-pages";
import { treatmentSlugSchema } from "@/lib/data/content-pages";
import { getRepository } from "@/lib/data";
import { bookHref } from "@/lib/data/page-data";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { formatWorkDays, shortName } from "@/lib/utils/people";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs/Breadcrumbs";
import { Container } from "@/components/layout/Container/Container";
import { Section } from "@/components/layout/Section/Section";
import { CareFilter } from "@/components/sections/CareFilter/CareFilter";
import { CareRow } from "@/components/sections/CareRow/CareRow";
import { CareUrgentCard } from "@/components/sections/CareUrgentCard/CareUrgentCard";
import { CtaBand } from "@/components/sections/CtaBand/CtaBand";
import { Button } from "@/components/ui/Button/Button";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import { NumberedList } from "@/components/ui/NumberedList/NumberedList";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./page.module.scss";
import { ScrollProgress } from "@/components/layout/ScrollProgress/ScrollProgress";

export async function generateMetadata({ params }: PageProps<"/[locale]/care">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const { care } = getContent(locale);
  return pageMetadata({ locale, path: "/care", ...care.meta });
}

const sageCategories: readonly CareCategory[] = ["children", "straightening"];
const pad = (n: number) => String(n).padStart(2, "0");

export default async function CarePage({ params }: PageProps<"/[locale]/care">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { care, treatment } = getContent(locale);
  const [tNav, tCommon, team] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getRepository().getTeam(locale),
  ]);

  const slugs = treatmentSlugSchema.options;
  const rows = slugs.map((slug, i) => {
    const item = treatment.items[slug];
    const dentist = team.find((p) => p.id === item.dentistId);
    // Part-time dentists show their days, so nobody books Dr. Bennani for a Monday.
    const dentistLine = dentist
      ? dentist.workDays.length < 6
        ? `${shortName(dentist.name)} · ${formatWorkDays(dentist.workDays, locale)}`
        : shortName(dentist.name)
      : null;
    return { slug, item, index: i + 1, dentistLine };
  });
  const urgentIndex = rows.length + 1;

  // Category counts for the filter, phrased by the ICU plural in the copy.
  const plural = createTranslator({ locale, messages: { c: { count: care.count } } });
  const countFor = (n: number) => plural("c.count", { count: n });
  const categories = Object.keys(care.filters) as CareCategory[];
  const counts: Record<string, string> = { all: countFor(rows.length + 1) };
  for (const cat of categories) {
    counts[cat] = countFor(
      rows.filter((r) => r.item.category === cat).length + (cat === "urgent" ? 1 : 0),
    );
  }

  const call = {
    href: telHref(brand.contact.phone),
    label: `${tCommon("call")} ${formatPhone(brand.contact.phone)}`,
  };

  return (
    <>
      <ScrollProgress />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tNav("home"), path: "/" },
          { name: tNav("care"), path: "/care" },
        ])}
      />
      <header className={styles.careHero}>
        <Container className={styles.careHeroInner}>
          <Breadcrumbs
            locale={locale}
            items={[{ label: tNav("home"), href: "/" }, { label: tNav("care") }]}
          />
          <div className={styles.careHeroGrid}>
            <h1 className={styles.careHeroTitle} data-reveal="rise">
              <span className={styles.careHeroWord}>
                {care.headline.before}
                <span className={styles.careHeroDot}>{care.headline.accent}</span>
                <SmileLine variant="underline" draw />
              </span>
            </h1>
            <div className={styles.careHeroAside} data-reveal="settle">
              <Heading
                level={2}
                size="h3"
                headline={care.sideHeadline}
                className={styles.careHeroLead}
              />
              <p className={styles.careHeroText}>{care.sideText}</p>
            </div>
          </div>
        </Container>
      </header>

      <Section spacing="none" className={styles.careList}>
        <CareFilter
          label={care.filterLabel}
          options={[
            { value: "all", label: care.all },
            ...categories.map((cat) => ({ value: cat, label: care.filters[cat] })),
          ]}
          counts={counts}
        >
          {rows.map(({ slug, item, index, dentistLine }) => {
            const sage = sageCategories.includes(item.category);
            return (
              <CareRow
                key={slug}
                morphName={`care-photo-${slug}`}
                category={item.category}
                eyebrow={`${pad(index)} · ${care.filters[item.category]}`}
                tone={sage ? "sage" : "sand"}
                name={item.name}
                summary={item.summary}
                meta={[item.facts[0] ?? "", item.facts[1] ?? "", dentistLine ?? ""].filter(Boolean)}
                tags={item.tags}
                photo={item.photo}
                view={{ href: `/care/${slug}`, label: care.viewTreatment }}
                book={{
                  href: bookHref({
                    step: 2,
                    treatment: item.bookService,
                    ...(item.category === "straightening" ? { dentist: item.dentistId } : {}),
                  }),
                  label: care.bookThis,
                }}
              />
            );
          })}
          <CareUrgentCard
            eyebrow={`${pad(urgentIndex)} · ${care.filters.urgent}`}
            name={care.emergency.name}
            text={care.emergency.text}
            call={call}
            whatsapp={{ href: whatsappHref(brand.contact.whatsapp), label: tCommon("whatsapp") }}
            more={{ href: "/care/emergencies", label: care.emergency.whatToDo }}
          />
        </CareFilter>
      </Section>

      <Section tone="surface" spacing="lg" labelledBy="care-promise">
        <div className={styles.carePromise}>
          <Eyebrow tone="muted" className={styles.carePromiseEyebrow}>
            <span id="care-promise">{care.promise.eyebrow}</span>
          </Eyebrow>
          <NumberedList items={care.promise.items} variant="columns" numbering="roman" />
        </div>
      </Section>

      <CtaBand
        id="care-cta"
        tone="ink"
        layout="split"
        headline={care.cta.headline}
        text={care.cta.text}
      >
        <Button href={bookHref({ step: 2, treatment: "check-ups" })}>{care.cta.book}</Button>
        <Button href="/contact" variant="secondary">
          {care.cta.ask}
        </Button>
      </CtaBand>
    </>
  );
}
