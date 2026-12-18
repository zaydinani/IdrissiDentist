import { getTranslations } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getRepository } from "@/lib/data";
import { groupWeeklyHours } from "@/lib/data/opening";
import { Link } from "@/lib/i18n/navigation";
import { intlLocale } from "@/lib/i18n/routing";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { Container } from "../Container/Container";
import { LanguageSwitch } from "../LanguageSwitch/LanguageSwitch";
import { NAV_ITEMS } from "../NavLinks/navItems";
import { CookieSettingsButton } from "./CookieSettingsButton";
import styles from "./SiteFooter.module.scss";

export interface SiteFooterProps {
  locale: Locale;
}

/** "Mon–Fri" / "Sat" in the page language. */
function dayRange(days: number[], locale: Locale) {
  const fmt = new Intl.DateTimeFormat(intlLocale[locale], { weekday: "short", timeZone: "UTC" });
  // 2023-01-01 was a Sunday, so day n of that week is weekday n.
  const name = (d: number) => fmt.format(new Date(Date.UTC(2023, 0, 1 + d, 12)));
  const first = days[0];
  const last = days.at(-1);
  if (first === undefined || last === undefined) return "";
  return first === last ? name(first) : `${name(first)}–${name(last)}`;
}

export async function SiteFooter({ locale }: SiteFooterProps) {
  const [t, tNav] = await Promise.all([
    getTranslations({ locale, namespace: "footer" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  const hours = groupWeeklyHours(await getRepository().getOpeningHours());
  const methods = brand.payment.methods.map((m) => t(`methods.${m}`)).join(", ");
  const year = new Date().getFullYear();
  const { address, contact } = brand;

  return (
    <footer className={styles.siteFooter} data-scheme="ink">
      <SmileLine variant="edge" mirrored className={styles.siteFooterEdge} />
      <Container className={styles.siteFooterGrid}>
        <div className={styles.siteFooterAbout}>
          <span className={styles.siteFooterName} lang="fr" translate="no">
            {brand.shortName}
          </span>
          <p className={styles.siteFooterText}>
            {t("about", { name: brand.name, city: address.city, year: brand.openedYear })}
          </p>
        </div>

        <div className={styles.siteFooterColumn}>
          <h2 className={styles.siteFooterHeading}>{t("visit")}</h2>
          <address className={styles.siteFooterAddress}>
            {address.street}, {address.city}
          </address>
          <dl className={styles.siteFooterHours} aria-label={t("hours")}>
            {hours.map((group) => (
              <div key={group.days.join()} className={styles.siteFooterHoursRow}>
                <dt>{dayRange(group.days, locale)}</dt>
                <dd className={styles.siteFooterHoursTime} dir="ltr">
                  {group.ranges.length
                    ? group.ranges.map((r) => `${r.start}–${r.end}`).join(", ")
                    : t("closed")}
                </dd>
              </div>
            ))}
          </dl>
          <a
            className={styles.siteFooterLink}
            href={address.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("map")}
          </a>
        </div>

        <div className={styles.siteFooterColumn}>
          <h2 className={styles.siteFooterHeading}>{t("contact")}</h2>
          <a className={styles.siteFooterLink} href={telHref(contact.phone)} dir="ltr">
            {formatPhone(contact.phone)}
          </a>
          <a
            className={styles.siteFooterLink}
            href={whatsappHref(contact.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a className={styles.siteFooterLink} href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </div>

        <nav className={styles.siteFooterColumn} aria-labelledby="footer-clinic">
          <h2 id="footer-clinic" className={styles.siteFooterHeading}>
            {t("clinic")}
          </h2>
          {NAV_ITEMS.map(({ key, href }) => (
            <Link key={key} className={styles.siteFooterLink} href={href}>
              {tNav(key)}
            </Link>
          ))}
          <Link className={styles.siteFooterLink} href="/contact">
            {tNav("contact")}
          </Link>
        </nav>
      </Container>

      <Container>
        {/* Decorative watermark: drawn by CSS from data-word so it is not page text. */}
        <span
          className={styles.siteFooterGiant}
          data-word={brand.shortName}
          aria-hidden="true"
          lang="fr"
        />
      </Container>

      <Container className={styles.siteFooterBottom}>
        <p className={styles.siteFooterSmall}>
          {t("payment", { methods })} · © {year}
        </p>
        <ul className={styles.siteFooterLegal}>
          <li>
            <Link className={styles.siteFooterLink} href="/legal">
              {t("legal")}
            </Link>
          </li>
          <li>
            <Link className={styles.siteFooterLink} href="/privacy">
              {t("privacy")}
            </Link>
          </li>
          <li>
            <CookieSettingsButton>{t("cookieSettings")}</CookieSettingsButton>
          </li>
          <li>
            <LanguageSwitch />
          </li>
        </ul>
      </Container>
    </footer>
  );
}
