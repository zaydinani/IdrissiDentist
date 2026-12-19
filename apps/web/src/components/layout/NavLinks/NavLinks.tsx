"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { NAV_ITEMS } from "./navItems";
import styles from "./NavLinks.module.scss";

export type NavLinksLayout = "row" | "stacked";

export interface NavLinksProps {
  layout?: NavLinksLayout;
  /** Lets the phone menu close itself when a link is followed. */
  onNavigate?: () => void;
  className?: string;
}

const layoutClass: Record<NavLinksLayout, string | undefined> = {
  row: styles.navLinksRow,
  stacked: styles.navLinksStacked,
};

/** Main navigation. The current section gets the smile underline and aria-current. */
export function NavLinks({ layout = "row", onNavigate, className }: NavLinksProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("label")} className={clsx(styles.navLinks, layoutClass[layout], className)}>
      <ul className={styles.navLinksList}>
        {NAV_ITEMS.map(({ key, href }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={key}>
              <Link
                href={href}
                className={clsx(styles.navLinksLink, active && styles.navLinksLinkIsActive)}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
              >
                <span className={styles.navLinksLabel}>
                  {t(key)}
                  {/* Every link carries the line: shown on the current page, drawn on hover. */}
                  <span className={styles.navLinksSmile}>
                    <span className={styles.navLinksSmileInner}>
                      <SmileLine variant="underline" />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
