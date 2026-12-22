import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { localAddress } from "@/lib/brand/address";
import { getContent } from "@/lib/data/content";
import { getRepository } from "@/lib/data";
import { clinicClosures } from "@/lib/data/opening";
import { bookHref, buildHoursRows } from "@/lib/data/page-data";
import { Link } from "@/lib/i18n/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { addDays, toClinicDate } from "@/lib/utils/dates";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { ContactForm } from "@/components/forms/ContactForm/ContactForm";
import { CallCard } from "@/components/sections/CallCard/CallCard";
import { HoursTable } from "@/components/sections/HoursTable/HoursTable";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { Icon } from "@/components/ui/Icon/Icon";
import { MapBlock } from "@/components/sections/MapBlock/MapBlock";
import { sendContactMessage } from "./actions";
import styles from "./page.module.scss";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/contact", ...getContent(locale).contact.meta });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { contact: c, home } = getContent(locale);
  const repo = getRepository();
  const today = toClinicDate(new Date());
  const [tNav, tCommon, hours, closures] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    repo.getOpeningHours(),
    repo.getClosures({ from: today, to: addDays(today, 60) }, locale),
  ]);
  const phone = formatPhone(brand.contact.phone);
  const [introBefore, introAfter] = c.intro.split("{link}");

  const channels = [
    {
      label: c.channels.call.label,
      value: <span dir="ltr">{phone}</span>,
      href: telHref(brand.contact.phone),
      text: c.channels.call.text,
    },
    {
      label: c.channels.whatsapp.label,
      value: c.channels.whatsapp.title,
      href: whatsappHref(brand.contact.whatsapp),
      text: c.channels.whatsapp.text,
    },
    {
      label: c.channels.email.label,
      value: <span dir="ltr">{brand.contact.email}</span>,
      href: `mailto:${brand.contact.email}`,
      text: c.channels.email.text,
    },
  ];

  return (
    <>
      <PageHero
        locale={locale}
        breadcrumbs={[{ label: tNav("home"), href: "/" }, { label: tNav("contact") }]}
        headline={c.headline}
        size="displayXl"
        aside={
          <p className={styles.contactIntro}>
            {introBefore}
            <Link href={bookHref()} className={styles.contactIntroLink}>
              {c.introLink}
            </Link>
            {introAfter}
          </p>
        }
      />

      <Section spacing="none">
        <ul role="list" className={styles.contactChannels}>
          {channels.map((ch) => (
            <li key={ch.label} className={styles.contactChannel} data-reveal="rise">
              <p className={styles.contactChannelLabel}>{ch.label}</p>
              <a href={ch.href} className={styles.contactChannelValue}>
                {ch.value}
              </a>
              <p className={styles.contactChannelText}>{ch.text}</p>
            </li>
          ))}
          <li className={styles.contactChannel} data-reveal="rise">
            <p className={styles.contactChannelLabel}>{c.channels.visit.label}</p>
            <address className={styles.contactChannelValue}>
              {brand.address.street}
              <br />
              {localAddress(locale).city}
            </address>
            <p className={styles.contactChannelText}>
              {c.channels.visit.text} ·{" "}
              <Link href="/clinic" className={styles.contactChannelLink}>
                {c.channels.visit.directions}
                <Icon icon={ArrowRight} size="sm" flipInRtl />
              </Link>
            </p>
          </li>
        </ul>
      </Section>

      <Section spacing="lg">
        <div className={styles.contactGrid}>
          <ContactForm locale={locale} labels={c.form} action={sendContactMessage} />
          <aside className={styles.contactAside}>
            <CallCard
              tone="clay"
              eyebrow={c.pain.eyebrow}
              title={c.pain.title}
              text={c.pain.text}
              call={{
                href: telHref(brand.contact.phone),
                label: `${tCommon("call")} ${phone}`,
              }}
            />
            <div className={styles.contactHours} data-scheme="ink">
              <p className={styles.contactHoursTitle}>{c.hoursTitle}</p>
              <HoursTable
                rows={buildHoursRows(hours, locale, home.visit.sundayNote)}
                live={{ hours, closures: clinicClosures(closures) }}
                todayLabel={tCommon("today")}
                label={c.hoursTitle}
              />
              <MapBlock map={c.map} credit={tCommon("mapCredit")} className={styles.contactMap} />
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
