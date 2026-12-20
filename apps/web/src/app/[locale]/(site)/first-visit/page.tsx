import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { bookHref } from "@/lib/data/page-data";
import { pageMetadata } from "@/lib/seo/metadata";
import { telHref, whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { CtaBand } from "@/components/sections/CtaBand/CtaBand";
import { InfoColumns } from "@/components/sections/InfoColumns/InfoColumns";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { PanelCard } from "@/components/sections/PanelCard/PanelCard";
import { Button } from "@/components/ui/Button/Button";
import { CheckList } from "@/components/ui/CheckList/CheckList";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { FactGrid } from "@/components/ui/FactGrid/FactGrid";
import { Heading } from "@/components/ui/Heading/Heading";
import { MinutesBadge } from "@/components/ui/MinutesBadge/MinutesBadge";
import { Timeline } from "@/components/ui/Timeline/Timeline";
import styles from "./page.module.scss";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/first-visit">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/first-visit", ...getContent(locale).firstVisit.meta });
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function FirstVisitPage({ params }: PageProps<"/[locale]/first-visit">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { firstVisit: f } = getContent(locale);
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const book = bookHref({ step: 2, treatment: "check-ups" });

  return (
    <>
      <PageHero
        locale={locale}
        breadcrumbs={[{ label: tNav("home"), href: "/" }, { label: tNav("firstVisit") }]}
        headline={f.headline}
        size="display"
        asideAlign="center"
        aside={
          <MinutesBadge value={f.badge.value} label={f.badge.label} className={styles.firstBadge} />
        }
      >
        <p>{f.intro}</p>
        <div className={styles.firstActions}>
          <Button href={book}>{f.book}</Button>
          <Button href={telHref(brand.contact.phone)} variant="secondary">
            {f.call}
          </Button>
        </div>
      </PageHero>

      <Section tone="surface" spacing="lg" labelledBy="bring-title">
        <div className={styles.firstBring}>
          <div className={styles.firstBringHead}>
            <Eyebrow tone="muted">{f.bring.eyebrow}</Eyebrow>
            <Heading id="bring-title" level={2} size="h1" headline={f.bring.headline} />
            <p className={styles.firstMuted}>{f.bring.text}</p>
          </div>
          <FactGrid
            tone="page"
            items={f.bring.items.map((item, i) => ({ value: pad(i + 1), ...item }))}
          />
        </div>
      </Section>

      <Section spacing="lg" labelledBy="timeline-title">
        <div className={styles.firstTimeline}>
          <div className={styles.firstTimelineHead}>
            <Heading id="timeline-title" level={2} size="h1" headline={f.timeline.headline} />
            <p className={styles.firstMuted}>{f.timeline.note}</p>
          </div>
          <Timeline items={f.timeline.items} className={styles.firstTimelineList} />
        </div>
      </Section>

      <InfoColumns
        id="nervous-title"
        headline={f.nervous.headline}
        intro={f.nervous.text}
        items={f.nervous.items}
      />

      <Section spacing="lg">
        <div className={styles.firstCards}>
          <PanelCard
            layout="side"
            accentEyebrow
            eyebrow={f.children.eyebrow}
            title={f.children.title}
            text={f.children.text}
            photo={f.children.photo}
            link={{ href: "/care/children", label: f.children.link }}
          />
          <div className={styles.firstLeave} data-reveal="settle">
            <Eyebrow tone="muted">{f.leaveWith.eyebrow}</Eyebrow>
            <h2 className={styles.firstLeaveTitle}>{f.leaveWith.title}</h2>
            <CheckList items={f.leaveWith.items} variant="rows" />
          </div>
        </div>
      </Section>

      <CtaBand id="first-visit-cta" headline={f.cta.headline} text={f.cta.text}>
        <Button href={book}>{f.cta.book}</Button>
        <Button href={whatsappHref(brand.contact.whatsapp)} variant="secondary">
          {f.cta.whatsapp}
        </Button>
      </CtaBand>
    </>
  );
}
