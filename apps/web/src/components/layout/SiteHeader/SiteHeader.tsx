import { getTranslations } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getRepository } from "@/lib/data";
import { Link } from "@/lib/i18n/navigation";
import { clinicClosures } from "@/lib/data/opening";
import { addDays, toClinicDate } from "@/lib/utils/dates";
import { telHref } from "@/lib/utils/phone";
import { Button } from "@/components/ui/Button/Button";
import { Wordmark } from "@/components/ui/Wordmark/Wordmark";
import { Container } from "../Container/Container";
import { EmergencyBar } from "../EmergencyBar/EmergencyBar";
import { LanguageSwitch } from "../LanguageSwitch/LanguageSwitch";
import { NavLinks } from "../NavLinks/NavLinks";
import { PhoneMenu } from "../PhoneMenu/PhoneMenu";
import { ThemeToggle } from "../ThemeToggle/ThemeToggle";
import { HeaderFrame } from "./HeaderFrame";
import styles from "./SiteHeader.module.scss";

export interface SiteHeaderProps {
  locale: Locale;
}

export async function SiteHeader({ locale }: SiteHeaderProps) {
  const [t, tc, tTheme] = await Promise.all([
    getTranslations({ locale, namespace: "header" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "theme" }),
  ]);
  const repo = getRepository();
  // Pages are static, so hand the browser a year of holidays for the live open/closed text.
  const today = toClinicDate(new Date());
  const [hours, closures] = await Promise.all([
    repo.getOpeningHours(),
    repo.getClosures({ from: today, to: addDays(today, 366) }, locale),
  ]);

  return (
    <HeaderFrame>
      <EmergencyBar locale={locale} hours={hours} closures={clinicClosures(closures)} />
      <Container className={styles.siteHeaderInner}>
        <Link
          href="/"
          className={styles.siteHeaderHome}
          // Starts with the visible wordmark text, so voice control users can say what they see.
          aria-label={t("home", { name: `${brand.shortName} ${brand.tagline}` })}
        >
          <Wordmark size="md" />
        </Link>
        <NavLinks className={styles.siteHeaderNav} />
        <div className={styles.siteHeaderActions}>
          <LanguageSwitch className={styles.siteHeaderLanguages} />
          <ThemeToggle labels={{ toLight: tTheme("toLight"), toDark: tTheme("toDark") }} />
          <Button href="/book" className={styles.siteHeaderBook}>
            {tc("bookVisit")}
          </Button>
          <PhoneMenu className={styles.siteHeaderMenu} phoneHref={telHref(brand.contact.phone)} />
        </div>
      </Container>
    </HeaderFrame>
  );
}
