import type { Metadata } from "next";
import { MapPin, MessageCircle } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { localAddress } from "@/lib/brand/address";
import { getContent } from "@/lib/data/content";
import { getRepository } from "@/lib/data";
import { bookHref, buildDailyHoursRows } from "@/lib/data/page-data";
import { intlLocale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { dentistJsonLd } from "@/lib/seo/jsonld";
import { addDays, formatClinicDate, toClinicDate } from "@/lib/utils/dates";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { Container } from "@/components/layout/Container/Container";
import { Section } from "@/components/layout/Section/Section";
import { CtaBand } from "@/components/sections/CtaBand/CtaBand";
import { HoursTable } from "@/components/sections/HoursTable/HoursTable";
import { MapBlock } from "@/components/sections/MapBlock/MapBlock";
import { OpeningStatus } from "@/components/layout/OpeningStatus/OpeningStatus";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { PhotoMosaic } from "@/components/sections/PhotoMosaic/PhotoMosaic";
import { Button } from "@/components/ui/Button/Button";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { InfoRows } from "@/components/ui/InfoRows/InfoRows";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import { StatGrid } from "@/components/ui/StatGrid/StatGrid";
import styles from "./page.module.scss";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/clinic">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/clinic", ...getContent(locale).clinic.meta });
}

/** Closures are edited from the dashboard: rebuild at most every 15 minutes. */
export const revalidate = 900;

export default async function ClinicPage({ params }: PageProps<"/[locale]/clinic">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { clinic: c, site } = getContent(locale);
  const repo = getRepository();
  const today = toClinicDate(new Date());
  const [tNav, tCommon, hours, closures] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    repo.getOpeningHours(),
    repo.getClosures({ from: today, to: addDays(today, 60) }, locale),
  ]);
  // Only whole-clinic closures matter here; a dentist's day off is not a closure.
  const clinicClosures = closures.filter((x) => !x.practitionerId && !x.range);
  const next = clinicClosures[0];
  const address = `${brand.address.street}, ${c.floor}`;
  const fullAddress = `${brand.address.street}, ${localAddress(locale).city}`;

  return (
    <>
      <JsonLd data={dentistJsonLd(locale, hours, site.description)} />
      <PageHero
        locale={locale}
        breadcrumbs={[{ label: tNav("home"), href: "/" }, { label: tNav("clinic") }]}
        headline={c.headline}
        size="display"
        aside={
          <address className={styles.clinicFind}>
            <Eyebrow tone="muted">{c.findUs}</Eyebrow>
            <span className={styles.clinicAddress}>
              {address}
              <br />
              {localAddress(locale).district}
            </span>
            <OpeningStatus hours={hours} closures={clinicClosures} />
          </address>
        }
      />

      <Section spacing="none">
        <PhotoMosaic photos={[c.photos[0]!, c.photos[1]!, c.photos[2]!, c.photos[3]!]} priority />
      </Section>

      <Section spacing="lg" labelledBy="inside-title">
        <div className={styles.clinicInside}>
          <Eyebrow tone="muted" className={styles.clinicInsideEyebrow}>
            <span id="inside-title">{c.inside.eyebrow}</span>
          </Eyebrow>
          <StatGrid
            items={c.inside.items.map((i) => ({
              value: i.value,
              title: i.title,
              caption: i.text,
              accent: i.accent ?? false,
            }))}
          />
        </div>
      </Section>

      <section className={styles.clinicHere} data-scheme="ink" aria-labelledby="here-title">
        <Container className={styles.clinicHereGrid}>
          <div className={styles.clinicHereText}>
            <Heading id="here-title" level={2} size="h1" headline={c.gettingHere.headline} />
            <InfoRows rows={c.gettingHere.rows} />
            <div className={styles.clinicHereActions}>
              <Button
                href={brand.address.mapUrl}
                variant="strong"
                icon={<Icon icon={MapPin} size="sm" />}
              >
                {c.gettingHere.openMap}
              </Button>
              <Button
                href={whatsappHref(
                  brand.contact.whatsapp,
                  c.gettingHere.sendAddressMessage.replace("{address}", fullAddress),
                )}
                variant="secondary"
                icon={<Icon icon={MessageCircle} size="sm" />}
              >
                {c.gettingHere.sendAddress}
              </Button>
            </div>
          </div>
          <MapBlock
            map={c.gettingHere.map}
            credit={tCommon("mapCredit")}
            className={styles.clinicMap}
          />
        </Container>
      </section>

      <Section spacing="lg" labelledBy="hours-title">
        <div className={styles.clinicHours}>
          <div className={styles.clinicHoursText}>
            <Eyebrow tone="muted">{c.hours.eyebrow}</Eyebrow>
            <Heading id="hours-title" level={2} size="h1" headline={c.hours.headline} />
            <p className={styles.clinicMuted}>{c.hours.text}</p>
            <div className={styles.clinicClosure} data-scheme="sage">
              <p className={styles.clinicClosureLabel}>{c.hours.closureLabel}</p>
              <p>
                {next
                  ? c.hours.closureText
                      .replace(
                        "{date}",
                        formatClinicDate(next.date, intlLocale[locale], {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                        }),
                      )
                      .replace("{reason}", next.reason)
                  : c.hours.noClosure}
              </p>
            </div>
          </div>
          <HoursTable
            rows={buildDailyHoursRows(hours, locale, c.hours.closedDay)}
            todayLabel={tCommon("today")}
            variant="table"
            label={c.hours.eyebrow}
            live={{ hours, closures: clinicClosures }}
          />
        </div>
      </Section>

      <CtaBand id="clinic-cta" layout="split" headline={c.cta.headline}>
        <Button href={bookHref()}>{tCommon("bookVisit")}</Button>
        <Button href={telHref(brand.contact.phone)} variant="secondary">
          <span dir="ltr">{formatPhone(brand.contact.phone)}</span>
        </Button>
      </CtaBand>
    </>
  );
}
