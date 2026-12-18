"use client";

import { openCookieSettings } from "@/lib/security/consent";
import styles from "./SiteFooter.module.scss";

export function CookieSettingsButton({ children }: { children: React.ReactNode }) {
  return (
    <button type="button" className={styles.siteFooterTextButton} onClick={openCookieSettings}>
      {children}
    </button>
  );
}
