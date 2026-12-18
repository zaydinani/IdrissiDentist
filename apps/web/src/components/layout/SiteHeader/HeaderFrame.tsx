"use client";

import { usePathname } from "@/lib/i18n/navigation";
import styles from "./SiteHeader.module.scss";

/**
 * The home hero is a dark band, so the header joins it (ink scheme) on "/" only.
 * usePathname also runs on the server, so the right scheme is in the first HTML.
 */
export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const onInk = usePathname() === "/";
  return (
    <header className={styles.siteHeader} data-scheme={onInk ? "ink" : undefined}>
      {children}
    </header>
  );
}
