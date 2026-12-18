import { getTranslations } from "next-intl/server";
import { Phone } from "lucide-react";
import { brand, type Locale } from "@/brand.config";
import type { WeeklyHours } from "@/lib/data/schemas";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { Icon } from "@/components/ui/Icon/Icon";
import { Container } from "../Container/Container";
import { OpenNow } from "../OpenNow/OpenNow";
import styles from "./EmergencyBar.module.scss";

export interface EmergencyBarProps {
  locale: Locale;
  hours: WeeklyHours;
  closedDates: string[];
}

/**
 * Top of every public page. Emergencies are never booked online: the bar sends people
 * to the phone, with today's real open/closed state (computed live in the browser).
 */
export async function EmergencyBar({ locale, hours, closedDates }: EmergencyBarProps) {
  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "emergency" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  return (
    <div className={styles.emergencyBar} data-scheme="clay">
      <Container className={styles.emergencyBarInner}>
        <p className={styles.emergencyBarText}>
          <strong>{t("toothache")}</strong> {t("callNow")}
          <OpenNow hours={hours} closedDates={closedDates} />
        </p>
        <div className={styles.emergencyBarLinks}>
          <a className={styles.emergencyBarLink} href={telHref(brand.contact.phone)}>
            <Icon icon={Phone} size="sm" />
            <span dir="ltr">{formatPhone(brand.contact.phone)}</span>
          </a>
          <a
            className={styles.emergencyBarLink}
            href={whatsappHref(brand.contact.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {tc("whatsapp")}
          </a>
        </div>
      </Container>
    </div>
  );
}
