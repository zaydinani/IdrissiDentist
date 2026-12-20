import type { Metadata } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { treatmentSlugSchema, type TreatmentSlug } from "@/lib/data/content-pages";
import { getRepository } from "@/lib/data";
import { bookHref, getNextTimes } from "@/lib/data/page-data";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";
import { formatDayRange, shortName } from "@/lib/utils/people";
import { Section } from "@/components/layout/Section/Section";
import { CareLinkCards } from "@/components/sections/CareLinkCards/CareLinkCards";
import { PanelCard } from "@/components/sections/PanelCard/PanelCard";
import { FaqList } from "@/components/sections/FaqList/FaqList";
import { InfoColumns } from "@/components/sections/InfoColumns/InfoColumns";
import { NextTimesBand } from "@/components/sections/NextTimesBand/NextTimesBand";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { Arch } from "@/components/ui/Arch/Arch";
import { Button } from "@/components/ui/Button/Button";
import { DurationTable } from "@/components/ui/DurationTable/DurationTable";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import { Media } from "@/components/ui/Media/Media";
import { TextLink } from "@/components/ui/TextLink/TextLink";
import { TimedSteps } from "@/components/ui/TimedSteps/TimedSteps";
import styles from "./page.module.scss";

type Params = { locale: Locale; slug: string };

/** Only the five treatments exist; anything else is a 404. */
export const dynamicParams = false;
export function generateStaticParams() {
  return treatmentSlugSchema.options.map((slug) => ({ slug }));
}

/** The booking band shows live free times: rebuild at most every 15 minutes. */
export const revalidate = 900;

function parseSlug(slug: string): TreatmentSlug {
  const parsed = treatmentSlugSchema.safeParse(slug);
  if (!parsed.success) notFound();
  return parsed.data;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/care/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as Params;
  const item = getContent(locale).treatment.items[parseSlug(slug)];
  return pageMetadata({ locale, path: `/care/${slug}`, ...item.meta });
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function TreatmentPage({ params }: PageProps<"/[locale]/care/[slug]">) {
  const { locale, slug: raw } = (await params) as Params;
  setRequestLocale(locale);
  const slug = parseSlug(raw);
  const { treatment, care, home } = getContent(locale);
  const item = treatment.items[slug];
  const slugs = treatmentSlugSchema.options;
  const number = pad(slugs.indexOf(slug) + 1);
  const repo = getRepository();

  const [tNav, tCommon, team] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    repo.getTeam(locale),
  ]);
  const dentist = team.find((p) => p.id === item.dentistId);
  const times = await getNextTimes(repo, {
    serviceId: item.bookService,
    // Orthodontics is Dr. Bennani's alone; the rest book "first available".
    ...(slug === "orthodontics" ? { practitionerId: item.dentistId } : {}),
    locale,
    label: (when) => tCommon("bookTime", { when }),
  });
  const book = bookHref({
    step: 2,
    treatment: item.bookService,
    ...(slug === "orthodontics" ? { dentist: item.dentistId } : {}),
  });
  const facts = dentist ? [...item.facts, shortName(dentist.name)] : item.facts;
  const crumbs = [
    { label: tNav("home"), href: "/" },
    { label: tNav("care"), href: "/care" },
    { label: item.name },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [
            { name: tNav("home"), path: "/" },
            { name: tNav("care"), path: "/care" },
            { name: item.name, path: `/care/${slug}` },
          ]),
          faqJsonLd(item.faq.items),
        ]}
      />
      <PageHero
        locale={locale}
        breadcrumbs={crumbs}
        eyebrow={`${number} · ${item.categoryLabel}`}
        headline={item.headline}
        size="displayXl"
        asideAlign="center"
        className={styles.treatmentHero}
        aside={
          <ViewTransition name={`care-photo-${slug}`} share="morph" default="none">
            <Arch
              ratio="4:5"
              tone={
                item.category === "children" || item.category === "straightening" ? "sage" : "tan"
              }
            >
              <Media media={item.photo} sizes="(min-width: 1024px) 34vw, 90vw" priority fill />
            </Arch>
          </ViewTransition>
        }
      >
        <p>{item.intro}</p>
        <ul className={styles.treatmentFacts} role="list">
          {facts.map((f) => (
            <li key={f} className={styles.treatmentFact}>
              {f}
            </li>
          ))}
        </ul>
        <div className={styles.treatmentActions}>
          <Button href={book}>{item.book}</Button>
          <Button href="/contact" variant="secondary">
            {care.cta.ask}
          </Button>
        </div>
      </PageHero>

      <Section tone="surface" spacing="lg" labelledBy="what-it-is">
        <div className={styles.treatmentWhat}>
          <Eyebrow tone="muted" as="p">
            <span id="what-it-is">{treatment.whatItIs}</span>
          </Eyebrow>
          <div className={styles.treatmentWhatBody}>
            <Heading
              level={2}
              size="h2"
              headline={item.whatItIs.lead}
              className={styles.treatmentWhatLead}
            />
            <p className={styles.treatmentWhatText}>{item.whatItIs.body}</p>
          </div>
        </div>
      </Section>

      <Section spacing="lg" labelledBy="steps-title">
        <div className={styles.treatmentSteps}>
          <div className={styles.treatmentStepsHead}>
            <Heading id="steps-title" level={2} size="h1" headline={item.steps.headline} />
            <p className={styles.treatmentStepsTotal}>{item.steps.total}</p>
          </div>
          <TimedSteps items={item.steps.items} total={item.steps.total} />
          <DurationTable
            caption={treatment.durationsCaption}
            columns={treatment.durationColumns}
            rows={item.durations}
            className={styles.treatmentDurations}
          />
        </div>
      </Section>

      <InfoColumns items={item.answers} id="treatment-answers" />

      <Section spacing="lg" labelledBy="treatment-faq">
        <div className={styles.treatmentFaq}>
          {dentist ? (
            <PanelCard
              eyebrow={treatment.whoDoesIt}
              title={dentist.name}
              text={[
                dentist.role,
                formatDayRange(dentist.workDays, locale),
                dentist.languages.map((c) => home.team.spoken[c] ?? c).join(", "),
              ].join(" · ")}
              photo={dentist.photo}
              link={{ href: "/team", label: treatment.meetTeam }}
            />
          ) : null}
          <div className={styles.treatmentFaqList}>
            <Heading id="treatment-faq" level={2} size="h2" headline={item.faq.headline} />
            <FaqList items={item.faq.items} defaultOpen={item.faq.items[0]?.id} />
          </div>
        </div>
      </Section>

      <Section spacing="sm" labelledBy="often-next">
        <div className={styles.treatmentNext}>
          <div className={styles.treatmentNextHead}>
            <Heading id="often-next" level={2} size="h2" headline={treatment.oftenNext} />
            <TextLink href="/care" className={styles.treatmentNextAll}>
              {treatment.allTreatments}
              <Icon icon={ArrowRight} size="sm" flipInRtl />
            </TextLink>
          </div>
          <CareLinkCards
            items={item.oftenNext.map((next) => {
              const n = treatment.items[next];
              return {
                href: `/care/${next}`,
                eyebrow: `${pad(slugs.indexOf(next) + 1)} · ${care.filters[n.category]}`,
                name: n.name,
              };
            })}
          />
        </div>
      </Section>

      <NextTimesBand
        id="treatment-times"
        headline={item.band.headline}
        text={item.band.text}
        times={times}
        calendar={{ href: book, label: treatment.fullCalendar }}
        empty={treatment.noTimes}
        className={styles.treatmentBand}
      />
    </>
  );
}
