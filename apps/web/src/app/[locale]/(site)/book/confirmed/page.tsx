import type { Metadata } from "next";
import { ArrowRight, CalendarPlus, MapPin } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { localAddress } from "@/lib/brand/address";
import { getRepository } from "@/lib/data";
import { getContent } from "@/lib/data/content";
import { bookHref } from "@/lib/data/page-data";
import { Link } from "@/lib/i18n/navigation";
import { intlLocale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { tokenSchema, toDisplay } from "@/lib/booking/view";
import { formatClinicDate } from "@/lib/utils/dates";
import { Section } from "@/components/layout/Section/Section";
import { AppointmentCard } from "@/components/sections/AppointmentCard/AppointmentCard";
import { Button } from "@/components/ui/Button/Button";
import { CheckList } from "@/components/ui/CheckList/CheckList";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./page.module.scss";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/book/confirmed">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({
    locale,
    path: "/book/confirmed",
    ...getContent(locale).confirmed.meta,
    noindex: true,
  });
}

export default async function ConfirmedPage({
  params,
  searchParams,
}: PageProps<"/[locale]/book/confirmed">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { ref } = await searchParams;
  const { confirmed: c, manage: m, home } = getContent(locale);
  const intl = intlLocale[locale];
  const token = tokenSchema.safeParse(Array.isArray(ref) ? ref[0] : ref);
  const view = token.success
    ? await getRepository().getAppointmentByToken(token.data, locale)
    : null;

  if (!token.success || !view || view.state === "cancelled") {
    return (
      <Section className={styles.confirmed}>
        <div className={styles.confirmedHead}>
          <h1 className={styles.confirmedMissingTitle}>{c.missing.title}</h1>
          <p className={styles.confirmedText}>{c.missing.text}</p>
          <Button href={bookHref()}>{c.missing.book}</Button>
        </div>
      </Section>
    );
  }

  const tStatus = await getTranslations({ locale, namespace: "status" });
  const a = toDisplay(view);
  const weekday = formatClinicDate(a.date, intl, { weekday: "long" });
  const calendarHref = `/api/calendar?ref=${encodeURIComponent(token.data)}&locale=${locale}`;

  return (
    <Section className={styles.confirmed}>
      <div className={styles.confirmedHead}>
        <SmileLine variant="inline" draw className={styles.confirmedSmile} />
        <Eyebrow className={styles.confirmedEyebrow}>{c.eyebrow}</Eyebrow>
        <Heading
          level={1}
          size="display"
          align="center"
          headline={{ before: c.before, accent: weekday, after: c.after }}
        />
        <p className={styles.confirmedText}>{c.text}</p>
      </div>

      <div className={styles.confirmedGrid}>
        <AppointmentCard
          date={a.date}
          time={a.time}
          intl={intl}
          what={`${a.serviceName} · ${m.minutes.replace("{minutes}", String(a.minutes))}`}
          who={`${m.with} ${a.practitionerName}`}
          status={{ kind: a.status, label: tStatus(a.status) }}
          where={{
            label: c.where,
            lines: [`${brand.address.street}, ${home.visit.floor}`, localAddress(locale).district],
          }}
          reference={{ label: c.reference, value: a.reference }}
        >
          {/* A plain link: the file comes from a route handler, not a page. */}
          <a href={calendarHref} download className={styles.confirmedCalendar}>
            <Icon icon={CalendarPlus} size="sm" />
            {c.addToCalendar}
          </a>
          <a
            href={brand.address.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.confirmedDirections}
          >
            <Icon icon={MapPin} size="sm" />
            {c.directions}
          </a>
          <Link href={`/appointment/${token.data}`} className={styles.confirmedChange}>
            {c.change}
          </Link>
        </AppointmentCard>

        <div className={styles.confirmedBring}>
          <h2 className={styles.confirmedBringTitle}>{c.bring.title}</h2>
          <CheckList items={c.bring.items} variant="rows" />
          <p className={styles.confirmedArrive}>{c.arrive}</p>
          <Link href="/first-visit" className={styles.confirmedFirstVisit}>
            {c.firstVisitLink}
            <Icon icon={ArrowRight} size="sm" flipInRtl />
          </Link>
        </div>
      </div>
    </Section>
  );
}
