import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { getRepository } from "@/lib/data";
import { buildHoursRows } from "@/lib/data/page-data";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";
import { addDays, toClinicDate } from "@/lib/utils/dates";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs/Breadcrumbs";
import { Container } from "@/components/layout/Container/Container";
import { Section } from "@/components/layout/Section/Section";
import { CallCard } from "@/components/sections/CallCard/CallCard";
import { EmergencyPicker } from "@/components/sections/EmergencyPicker/EmergencyPicker";
import { HoursTable } from "@/components/sections/HoursTable/HoursTable";
import { OpeningStatus } from "@/components/layout/OpeningStatus/OpeningStatus";
import { clinicClosures } from "@/lib/data/opening";
import { AlertBox } from "@/components/ui/AlertBox/AlertBox";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./page.module.scss";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/care/emergencies">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({
    locale,
    path: "/care/emergencies",
    ...getContent(locale).emergencies.meta,
  });
}

/** Closures can change the open/closed badge: rebuild at most every 15 minutes. */
export const revalidate = 900;

/**
 * Call-first. No booking button anywhere on this page: emergencies are never booked online.
 */
export default async function EmergenciesPage({ params }: PageProps<"/[locale]/care/emergencies">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { emergencies: e, home, care } = getContent(locale);
  const repo = getRepository();
  const today = toClinicDate(new Date());
  const [tNav, tCommon, hours, closures] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    repo.getOpeningHours(),
    repo.getClosures({ from: today, to: addDays(today, 60) }, locale),
  ]);
  const closedDays = clinicClosures(closures);
  const phone = formatPhone(brand.contact.phone);
  const tel = telHref(brand.contact.phone);
  const name = care.emergency.name;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [
            { name: tNav("home"), path: "/" },
            { name: tNav("care"), path: "/care" },
            { name, path: "/care/emergencies" },
          ]),
          // The first-aid picker as questions and answers, so search can show the steps.
          faqJsonLd(
            e.picker.scenarios.map((s) => ({
              question: s.title,
              answer: `${s.steps.join(" ")} ${e.picker.avoid}: ${s.avoid}`,
            })),
          ),
        ]}
      />

      <header className={styles.emergencyHero} data-scheme="clay">
        <SmileLine variant="art" className={styles.emergencyHeroSwoosh} />
        <Container className={styles.emergencyHeroInner}>
          <Breadcrumbs
            locale={locale}
            items={[
              { label: tNav("home"), href: "/" },
              { label: tNav("care"), href: "/care" },
              { label: name },
            ]}
          />
          <div className={styles.emergencyHeroGrid}>
            <div className={styles.emergencyHeroMain} data-reveal="rise">
              <OpeningStatus hours={hours} closures={closedDays} variant="pill" emergency />
              <Heading
                level={1}
                size="displayXl"
                headline={e.headline}
                className={styles.emergencyHeroTitle}
              />
              <p className={styles.emergencyHeroIntro}>{e.intro}</p>
            </div>
            <div className={styles.emergencyHeroActions} data-reveal="settle">
              <a href={tel} className={styles.emergencyCall}>
                <span className={styles.emergencyCallText}>
                  <span className={styles.emergencyCallLabel}>{e.callLabel}</span>
                  <span className={styles.emergencyCallNumber} dir="ltr">
                    {phone}
                  </span>
                </span>
                <Icon icon={Phone} size="lg" />
              </a>
              <a href={whatsappHref(brand.contact.whatsapp)} className={styles.emergencyWhatsapp}>
                <Icon icon={MessageCircle} size="sm" />
                {e.whatsapp}
              </a>
            </div>
          </div>
        </Container>
      </header>

      <Section spacing="none" className={styles.emergencyAlert}>
        <AlertBox lead={e.redFlag.lead}>{e.redFlag.text}</AlertBox>
      </Section>

      <Section spacing="lg" labelledBy="what-happened">
        <div className={styles.emergencyPick}>
          <div className={styles.emergencyPickHead}>
            <Heading id="what-happened" level={2} size="h1" headline={e.picker.headline} />
            <p className={styles.emergencyPickIntro}>{e.picker.intro}</p>
          </div>
          <EmergencyPicker
            label={e.picker.label}
            avoidLabel={e.picker.avoid}
            scenarios={e.picker.scenarios}
            aside={
              <>
                <CallCard
                  eyebrow={e.picker.then.eyebrow}
                  title={e.picker.then.title}
                  text={e.picker.then.text}
                  call={{ href: tel, label: `${tCommon("call")} ${phone}` }}
                />
                <p className={styles.emergencyDisclaimer}>{e.picker.disclaimer}</p>
              </>
            }
          />
        </div>
      </Section>

      <Section tone="surface" spacing="lg" labelledBy="emergency-hours">
        <div className={styles.emergencyHours}>
          <div className={styles.emergencyHoursText}>
            <Eyebrow tone="muted">{e.hours.eyebrow}</Eyebrow>
            <Heading id="emergency-hours" level={2} size="h1" headline={e.hours.headline} />
            <p className={styles.emergencyHoursLead}>{e.hours.text}</p>
          </div>
          <div className={styles.emergencyHoursTable}>
            <HoursTable
              rows={buildHoursRows(hours, locale, home.visit.sundayNote)}
              todayLabel={tCommon("today")}
              variant="table"
              label={e.hours.eyebrow}
            />
            <div className={styles.emergencyNight} data-scheme="sage">
              <p className={styles.emergencyNightLabel}>{e.hours.night.label}</p>
              <p>{e.hours.night.text}</p>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
