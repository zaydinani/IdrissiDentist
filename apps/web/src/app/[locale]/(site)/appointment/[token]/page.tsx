import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getRepository } from "@/lib/data";
import { bookingWindow } from "@/lib/data/availability";
import { getContent } from "@/lib/data/content";
import { intlLocale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { tokenSchema, toDisplay } from "@/lib/booking/view";
import { toClinicDate } from "@/lib/utils/dates";
import { telHref, whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { ManageAppointment } from "@/components/forms/ManageAppointment/ManageAppointment";
import { Button } from "@/components/ui/Button/Button";
import { CallCard } from "@/components/sections/CallCard/CallCard";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import type { StatusKind } from "@/components/ui/StatusPill/StatusPill";
import { cancelAppointment, rescheduleAppointment } from "./actions";
import styles from "./page.module.scss";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/appointment/[token]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale; token: string };
  // The token never goes into the canonical URL or anywhere a search engine could keep it.
  return pageMetadata({
    locale,
    path: "/appointment",
    ...getContent(locale).manage.meta,
    noindex: true,
  });
}

const STATUSES: StatusKind[] = [
  "pending",
  "confirmed",
  "active",
  "completed",
  "cancelled",
  "no_show",
  "free",
  "full",
  "closed",
];

export default async function ManagePage({ params }: PageProps<"/[locale]/appointment/[token]">) {
  const { locale, token: rawToken } = (await params) as { locale: Locale; token: string };
  setRequestLocale(locale);
  const { manage: m, book, home } = getContent(locale);
  const [tCommon, tStatus] = await Promise.all([
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "status" }),
  ]);
  const call = { href: telHref(brand.contact.phone), label: tCommon("callClinic") };
  const whatsapp = { href: whatsappHref(brand.contact.whatsapp), label: tCommon("whatsapp") };

  const token = tokenSchema.safeParse(rawToken);
  const repo = getRepository();
  const view = token.success ? await repo.getAppointmentByToken(token.data, locale) : null;

  if (!token.success || !view) {
    return (
      <Section className={styles.managePage}>
        <div className={styles.manageInvalid}>
          <Eyebrow>{m.eyebrow}</Eyebrow>
          <h1 className={styles.manageInvalidTitle}>{m.invalid.title}</h1>
          <p className={styles.manageInvalidText}>{m.invalid.text}</p>
          <CallCard call={call} whatsapp={whatsapp} />
          <Button href="/" variant="quiet">
            {m.invalid.home}
          </Button>
        </div>
      </Section>
    );
  }

  const appt = toDisplay(view);
  const now = new Date();
  const window = {
    today: toClinicDate(now),
    ...bookingWindow(now, (await getRepository().getSiteSettings()).bookingWindowWeeks),
  };
  const nextDays =
    view.state === "upcoming"
      ? await repo.getNextFreeDays({
          count: 5,
          serviceId: appt.serviceId,
          practitionerId: appt.practitionerId,
        })
      : [];
  // The visit's own time is not a "new" time.
  const nextTimes = nextDays
    .map((d) => ({ date: d.date, time: d.firstSlot.time }))
    .filter((t) => !(t.date === appt.date && t.time === appt.time))
    .slice(0, 4);

  const statusLabels = Object.fromEntries(STATUSES.map((s) => [s, tStatus(s)])) as Record<
    StatusKind,
    string
  >;

  return (
    <Section className={styles.managePage}>
      <div className={styles.manageHead}>
        <Eyebrow tone="muted">{m.eyebrow}</Eyebrow>
        <Heading
          level={1}
          size="display"
          headline={{ before: m.hello, accent: appt.firstName, after: m.helloAfter }}
        />
      </div>
      <ManageAppointment
        token={token.data}
        locale={locale}
        intl={intlLocale[locale]}
        initial={appt}
        nextTimes={nextTimes}
        window={window}
        copy={{ manage: m, day: book.day, time: book.time, reference: m.reference }}
        statusLabels={statusLabels}
        where={[`${brand.address.street}, ${home.visit.floor}`]}
        call={call}
        whatsapp={whatsapp}
        cancel={cancelAppointment}
        reschedule={rescheduleAppointment}
      />
    </Section>
  );
}
