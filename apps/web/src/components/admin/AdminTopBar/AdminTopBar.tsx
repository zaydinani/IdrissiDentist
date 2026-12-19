"use client";

import { Menu, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { WeeklyHours } from "@/lib/data/schemas";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import { OpeningStatus } from "@/components/layout/OpeningStatus/OpeningStatus";
import { PatientSearch } from "../PatientSearch/PatientSearch";
import styles from "./AdminTopBar.module.scss";

export interface AdminTopBarProps {
  drawerOpen: boolean;
  onMenu: () => void;
  onBook: () => void;
  hours: WeeklyHours | null;
  closures: { date: string; reason: string }[];
}

/** Patient search, the clinic's live status and the "Phone booking" button. */
export function AdminTopBar({ drawerOpen, onMenu, onBook, hours, closures }: AdminTopBarProps) {
  const t = useTranslations("admin.shell");
  return (
    <header className={styles.adminTopBar}>
      <button
        type="button"
        className={styles.adminTopBarMenu}
        onClick={onMenu}
        aria-expanded={drawerOpen}
        aria-controls="admin-sidebar"
      >
        <Icon icon={Menu} size="md" />
        <span className={styles.adminTopBarHidden}>{t("menu")}</span>
      </button>
      <PatientSearch />
      <div className={styles.adminTopBarStatus}>
        {hours ? <OpeningStatus hours={hours} closures={closures} variant="plain" /> : null}
      </div>
      <Button
        icon={<Icon icon={Plus} size="sm" />}
        onClick={onBook}
        className={styles.adminTopBarBook}
      >
        <span className={styles.adminTopBarBookLabel}>{t("phoneBooking")}</span>
      </Button>
    </header>
  );
}
