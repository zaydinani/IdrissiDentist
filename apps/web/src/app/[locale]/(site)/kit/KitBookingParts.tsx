import { getTranslations } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { getRepository } from "@/lib/data";
import { intlLocale } from "@/lib/i18n/routing";
import { Section } from "@/components/layout/Section/Section";
import { AppointmentCard } from "@/components/sections/AppointmentCard/AppointmentCard";
import { CookieTable } from "@/components/sections/CookieTable/CookieTable";
import { StepBar } from "@/components/ui/StepBar/StepBar";
import styles from "./page.module.scss";

/** Shared parts from the booking, manage and privacy pages, with the demo appointment. */
export async function KitBookingParts({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  const [t, tStatus] = await Promise.all([
    getTranslations({ locale, namespace: "kit" }),
    getTranslations({ locale, namespace: "status" }),
  ]);
  // Built from the next free time, not a stored booking: the kit never reads patient data.
  const repo = getRepository();
  const [next, services, team] = await Promise.all([
    repo.getNextFreeDays({ count: 1, serviceId: "check-ups" }),
    repo.getServices(locale),
    repo.getTeam(locale),
  ]);
  const first = next[0];
  const a = first
    ? {
        date: first.date,
        time: first.firstSlot.time,
        serviceName: services.find((s) => s.id === "check-ups")?.name ?? "",
        practitionerName: team.find((p) => p.id === "salma-idrissi")?.name ?? "",
        reference: "IDR-0000-0000",
        status: "pending" as const,
      }
    : null;
  const intl = intlLocale[locale];

  return (
    <>
      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.booking")}</h2>
        <div className={styles.kitStack}>
          <StepBar steps={c.book.steps} current={3} label={c.book.stepsLabel} />
          {a ? (
            <div className={styles.kitGrid}>
              <AppointmentCard
                date={a.date}
                time={a.time}
                intl={intl}
                what={a.serviceName}
                who={`${c.manage.with} ${a.practitionerName}`}
                where={{
                  label: c.confirmed.where,
                  lines: [brand.address.street, brand.address.district],
                }}
                reference={{ label: c.confirmed.reference, value: a.reference }}
              />
              <AppointmentCard
                layout="compact"
                date={a.date}
                time={a.time}
                intl={intl}
                what={a.serviceName}
                who={`${c.manage.with} ${a.practitionerName}`}
                status={{ kind: a.status, label: tStatus(a.status) }}
                where={{ label: "", lines: [brand.address.street] }}
                reference={{ label: c.manage.reference, value: a.reference }}
              />
            </div>
          ) : null}
        </div>
      </Section>
      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.cookies")}</h2>
        <CookieTable {...c.privacy.cookies} />
      </Section>
    </>
  );
}
