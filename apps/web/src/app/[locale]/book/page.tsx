import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getRepository } from "@/lib/data";
import { bookingWindow } from "@/lib/data/availability";
import { getContent } from "@/lib/data/content";
import { intlLocale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { toClinicDate } from "@/lib/utils/dates";
import { formatWorkDays } from "@/lib/utils/people";
import { telHref, whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import {
  BookingFlow,
  type BookDentistOption,
  type BookServiceOption,
} from "@/components/forms/BookingFlow/BookingFlow";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { confirmBooking } from "./actions";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[locale]/book">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/book", ...getContent(locale).book.meta });
}

export default async function BookPage({ params }: PageProps<"/[locale]/book">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  // The window starts tomorrow, so the page is rendered per request, never at build time.
  await connection();
  const { book } = getContent(locale);
  const repo = getRepository();
  const [tNav, tCommon, services, practitioners] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    repo.getServices(locale),
    repo.getPractitioners(locale),
  ]);

  const now = new Date();
  const window = { today: toClinicDate(now), ...bookingWindow(now, brand.booking.windowWeeks) };

  const options: BookServiceOption[] = book.treatment.options.flatMap((o) => {
    const s = services.find((x) => x.id === o.id);
    return s
      ? [
          {
            id: s.id,
            label: o.label,
            detail: o.detail,
            practitionerIds: s.practitionerIds,
            durationMinutes: s.durationMinutes,
            bookableOnline: s.bookableOnline,
            // A specialist-only treatment needs no choice: the one dentist who does it.
            ...(s.practitionerIds.length === 1 && s.id === "orthodontics"
              ? { autoDentist: s.practitionerIds[0] }
              : {}),
          },
        ]
      : [];
  });
  const dentists: BookDentistOption[] = practitioners
    .filter((p) => p.bookable)
    .map((p) => ({
      id: p.id,
      name: p.name,
      worksOn: book.dentist.worksOn.replace("{days}", formatWorkDays(p.workDays, locale)),
    }));

  return (
    <>
      <PageHero
        locale={locale}
        breadcrumbs={[{ label: tNav("home"), href: "/" }, { label: tCommon("bookVisit") }]}
        headline={book.headline}
        size="display"
        aside={<p className={styles.bookSide}>{book.side}</p>}
      />
      <Section spacing="none" className={styles.bookBody}>
        {/* The flow renders in the browser (it reads the URL); hold its space meanwhile so the
            footer does not jump up and back down. */}
        <Suspense
          fallback={
            <div className={styles.bookFallback} aria-busy="true">
              <Skeleton shape="block" count={3} />
            </div>
          }
        >
          <BookingFlow
            locale={locale}
            intl={intlLocale[locale]}
            copy={book}
            services={options}
            dentists={dentists}
            window={window}
            call={{ href: telHref(brand.contact.phone), label: tCommon("callClinic") }}
            whatsapp={{ href: whatsappHref(brand.contact.whatsapp), label: tCommon("whatsapp") }}
            confirm={confirmBooking}
          />
        </Suspense>
      </Section>
    </>
  );
}
