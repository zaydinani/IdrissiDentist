import { getTranslations } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { Section } from "@/components/layout/Section/Section";
import { EmptyState } from "@/components/admin/EmptyState/EmptyState";
import { Notice } from "@/components/admin/Notice/Notice";
import { ScreenHeader } from "@/components/admin/ScreenHeader/ScreenHeader";
import { StaffAvatar } from "@/components/admin/StaffAvatar/StaffAvatar";
import { StatTile } from "@/components/admin/StatTile/StatTile";
import { StatusChip } from "@/components/admin/StatusChip/StatusChip";
import styles from "./page.module.scss";

const STATUSES = [
  "pending",
  "confirmed",
  "active",
  "completed",
  "cancelled",
  "no_show",
  "free",
] as const;
const PEOPLE = ["Dr. Salma Idrissi", "Dr. Youssef Bennani", "Imane", "Khadija", "Leila"];

/** Dashboard building blocks that render without a signed-in session. The screens live under /admin. */
export async function KitAdminParts({ locale }: { locale: Locale }) {
  const [t, tA] = await Promise.all([
    getTranslations({ locale, namespace: "kit" }),
    getTranslations({ locale, namespace: "admin" }),
  ]);
  return (
    <Section spacing="sm">
      <h2 className={styles.kitSectionTitle}>{t("sections.admin")}</h2>
      <div className={styles.kitStack}>
        <ScreenHeader
          eyebrow={tA("appointments.eyebrow")}
          title={tA("appointments.titleA")}
          word={tA("appointments.titleB")}
        />
        <div className={styles.kitRow}>
          {STATUSES.map((s) => (
            <StatusChip key={s} status={s} label={tA(`status.${s}`)} />
          ))}
        </div>
        <div className={styles.kitGrid}>
          <StatTile value={14} label={tA("today.statVisits")} />
          <StatTile value={9} label={tA("today.statToCome")} tone="sage" />
          <StatTile value={2} label={tA("today.statWaiting")} tone="clay" />
          <StatTile value={1} label={tA("today.statCancelled")} tone="sand" />
        </div>
        <div className={styles.kitRow}>
          {PEOPLE.map((name) => (
            <StaffAvatar key={name} name={name} />
          ))}
          {PEOPLE.slice(0, 2).map((name) => (
            <StaffAvatar key={`${name}-sm`} name={name} size="sm" />
          ))}
        </div>
        <div className={styles.kitStack}>
          <Notice tone="info">{tA("schedule.websiteText")}</Notice>
          <Notice tone="warning">{tA("errors.visitsBooked")}</Notice>
          <Notice tone="danger">{tA("auth.locked")}</Notice>
          <Notice tone="calm">{tA("today.needsNothing")}</Notice>
        </div>
        <div className={styles.kitGrid}>
          <EmptyState title={tA("messages.empty.todo")} text={tA("messages.emptyText")} />
          <EmptyState title={tA("common.deniedTitle")} text={tA("common.deniedBody")} compact />
        </div>
        <p className={styles.kitBody}>{t("adminNote")}</p>
      </div>
    </Section>
  );
}
