"use client";

import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden/VisuallyHidden";
import styles from "./LanguageSwitch.module.scss";

export interface LanguageSwitchProps {
  className?: string;
}

/** EN · FR · ع. Keeps the current page: /en/care/fillings → /ar/care/fillings. */
export function LanguageSwitch({ className }: LanguageSwitchProps) {
  const t = useTranslations("language");
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t("label")} className={clsx(styles.languageSwitch, className)}>
      <ul className={styles.languageSwitchList}>
        {routing.locales.map((locale) => {
          const active = locale === current;
          return (
            <li key={locale} className={styles.languageSwitchItem}>
              <Link
                href={pathname}
                locale={locale}
                hrefLang={locale}
                lang={locale}
                className={clsx(
                  styles.languageSwitchLink,
                  active && styles.languageSwitchLinkIsActive,
                )}
                aria-current={active ? "true" : undefined}
              >
                <span aria-hidden="true">{t(`short.${locale}`)}</span>
                <VisuallyHidden>{t(locale)}</VisuallyHidden>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
