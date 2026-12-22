import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { localAddress } from "@/lib/brand/address";
import { getContent } from "@/lib/data/content";
import { getRepository } from "@/lib/data";
import { clinicClosures } from "@/lib/data/opening";
import { bookHref, buildHoursRows } from "@/lib/data/page-data";
import type { ServiceId } from "@/lib/data/schemas";
import { intlLocale } from "@/lib/i18n/routing";
import { dentistJsonLd } from "@/lib/seo/jsonld";
import { addDays, formatClinicDate, toClinicDate } from "@/lib/utils/dates";
import { formatWorkDays, shortName } from "@/lib/utils/people";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { Container } from "@/components/layout/Container/Container";
import { AboutStatement } from "@/components/sections/AboutStatement/AboutStatement";
import { BeforeAfterPair } from "@/components/sections/BeforeAfterPair/BeforeAfterPair";
import { BookingPeek, type PeekSlot } from "@/components/sections/BookingPeek/BookingPeek";
import { CareBento } from "@/components/sections/CareBento/CareBento";
import { ClearPlans } from "@/components/sections/ClearPlans/ClearPlans";
import { FaqPreview } from "@/components/sections/FaqPreview/FaqPreview";
import { FirstVisitBand } from "@/components/sections/FirstVisitBand/FirstVisitBand";
import { HomeHero } from "@/components/sections/HomeHero/HomeHero";
import { TeamSwitcher } from "@/components/sections/TeamSwitcher/TeamSwitcher";
import { Testimonials } from "@/components/sections/Testimonials/Testimonials";
import { VisitCard } from "@/components/sections/VisitCard/VisitCard";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const { home } = getContent(locale);
  return { title: { absolute: home.title }, description: home.description };
}

/** Free days change through the day: rebuild the page at most every 15 minutes. */
export const revalidate = 900;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { home, site } = getContent(locale);
  const repo = getRepository();
  const today = toClinicDate(new Date());

  const [tCommon, tHome, tFooter, hours, closures, team, services, testimonials, cases, settings] =
    await Promise.all([
      getTranslations({ locale, namespace: "common" }),
      getTranslations({ locale, namespace: "home" }),
      getTranslations({ locale, namespace: "footer" }),
      repo.getOpeningHours(),
      repo.getClosures({ from: today, to: addDays(today, 366) }, locale),
      repo.getTeam(locale),
      repo.getServices(locale),
      repo.getTestimonials(locale),
      repo.getBeforeAfter(locale),
      repo.getSiteSettings(),
    ]);
  const closedDays = clinicClosures(closures);
  const nameOf = (id: string | undefined) => shortName(team.find((p) => p.id === id)?.name ?? "");
  const lang = intlLocale[locale];

  // Hero badge: the real next free day for a check-up.
  const [heroDay] = await repo.getNextFreeDays({ count: 1 });
  const nextFree = heroDay
    ? {
        day: formatClinicDate(heroDay.date, lang, { weekday: "short", day: "numeric" }),
        detail: tHome("timesLeft", { count: heroDay.freeSlots }),
      }
    : null;

  // Booking peek: the next three free days per reason, first time of each.
  const peekIds = home.booking.reasons.map((r) => r.id).filter((id) => id !== "emergencies");
  const peekEntries = await Promise.all(
    peekIds.map(async (serviceId): Promise<[ServiceId, PeekSlot[]]> => {
      const days = await repo.getNextFreeDays({ count: 3, serviceId });
      const minutes = services.find((s) => s.id === serviceId)?.durationMinutes ?? 30;
      return [
        serviceId,
        days.map((d) => {
          const weekday = formatClinicDate(d.date, lang, { weekday: "short" });
          const day = formatClinicDate(d.date, lang, { day: "numeric" });
          return {
            key: d.date,
            weekday,
            day,
            time: d.firstSlot.time,
            detail: `${nameOf(d.firstSlot.practitionerIds[0])} · ${minutes} min`,
            href: bookHref({
              step: 5,
              treatment: serviceId,
              dentist: "any",
              date: d.date,
              time: d.firstSlot.time,
            }),
            summary: `${formatClinicDate(d.date, lang, { weekday: "short", day: "numeric" })}, ${d.firstSlot.time}`,
          };
        }),
      ];
    }),
  );

  const spoken = (codes: string[]) => codes.map((c) => home.team.spoken[c] ?? c).join(", ");
  const people = team.map((p) => ({
    id: p.id,
    name: p.name,
    role: p.role,
    bio: p.bio,
    languages: spoken(p.languages),
    days: formatWorkDays(p.workDays, locale),
    photo: p.photo,
    ...(p.bookable
      ? {
          book: {
            label: `${home.team.bookWith} ${shortName(p.name)}`,
            href: bookHref({ dentist: p.id }),
          },
        }
      : {}),
  }));

  const hoursRows = buildHoursRows(
    hours,
    locale,
    `${home.visit.sundayNote} · ${tFooter("emergencyByPhone")}`,
  );

  const phoneHref = telHref(brand.contact.phone);
  const firstVisitMinutes = services.find((s) => s.id === "check-ups")?.durationMinutes ?? 30;

  return (
    <>
      <JsonLd data={dentistJsonLd(locale, hours, site.description)} />
      <HomeHero
        content={home.hero}
        photo={home.hero.portrait}
        nextFree={nextFree}
        labels={{ book: tCommon("bookVisit"), call: tCommon("call") }}
        phoneHref={phoneHref}
        hours={hours}
        closures={closedDays}
      />
      <AboutStatement
        content={home.about}
        numbers={{
          since: brand.openedYear,
          dentists: team.filter((p) => p.bookable).length,
          languages: brand.languagesSpoken.length,
          firstVisitMinutes,
        }}
      />
      <CareBento content={home.care} hours={hours} closures={closedDays} />
      <FirstVisitBand content={home.firstVisit} />
      {settings.showBeforeAfter && cases.length > 0 ? (
        <BeforeAfterPair content={home.beforeAfter} cases={cases} />
      ) : null}

      <section className={styles.homeTeam} aria-labelledby="team-title">
        <Container className={styles.homeTeamInner}>
          <div className={styles.homeTeamHead}>
            <Heading id="team-title" level={2} headline={home.team.headline} reveal />
            <Button href="/team" variant="secondary">
              {home.team.cta}
            </Button>
          </div>
          <TeamSwitcher
            people={people}
            labels={{
              list: home.team.listLabel,
              languages: home.team.languagesLabel,
              days: home.team.daysLabel,
            }}
          />
        </Container>
      </section>

      {settings.showTestimonials && testimonials.length > 0 ? (
        <Testimonials content={home.testimonials} items={testimonials} />
      ) : null}
      <ClearPlans content={home.plans} />

      <section className={styles.homeVisit} aria-labelledby="booking-title">
        <Container className={styles.homeVisitGrid}>
          <VisitCard
            content={home.visit}
            address={{ street: brand.address.street, district: localAddress(locale).district }}
            hours={hoursRows}
            mapUrl={brand.address.mapUrl}
          />
          <BookingPeek
            content={home.booking}
            slots={Object.fromEntries(peekEntries)}
            phone={{ href: phoneHref, label: formatPhone(brand.contact.phone) }}
            whatsappHref={whatsappHref(brand.contact.whatsapp)}
          />
        </Container>
      </section>

      <FaqPreview content={home.faq} />
    </>
  );
}
