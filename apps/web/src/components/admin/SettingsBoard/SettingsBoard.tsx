"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  clinicDetailsSchema,
  type ClinicSettings,
  type ReminderTiming,
} from "@template-dental/shared/schemas/admin";
import { api, useAdminData } from "@/lib/admin/client";
import { Icon } from "@/components/ui/Icon/Icon";
import { Input } from "@/components/ui/Input/Input";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import styles from "./SettingsBoard.module.scss";

type Save = "saved" | "saving" | "error";
type DetailKey = keyof ClinicSettings["clinic"];
const DETAILS: DetailKey[] = ["name", "address", "phone", "whatsapp", "email", "instagram"];
const SECTIONS = ["details", "website", "booking", "reminders"] as const;

/** Owner settings. Every change saves on its own; the pill says when it's done. */
export function SettingsBoard() {
  const t = useTranslations("admin.settings");
  const tC = useTranslations("admin.common");
  const load = useAdminData<{ settings: ClinicSettings }>("/admin/settings");
  const [draft, setDraft] = useState<ClinicSettings | null>(null);
  const [save, setSave] = useState<Save>("saved");
  const [invalid, setInvalid] = useState<DetailKey | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settings = draft ?? load.data?.settings ?? null;

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  async function send(patch: Partial<ClinicSettings>) {
    setSave("saving");
    const res = await api<{ settings: ClinicSettings }>("/admin/settings", {
      method: "PATCH",
      body: patch,
    });
    if (res.ok && res.data) {
      setSave("saved");
      setDraft((d) => (d ? { ...d, ...res.data!.settings, clinic: d.clinic } : res.data!.settings));
    } else setSave("error");
  }

  function change(patch: Partial<ClinicSettings>, delay = 0) {
    if (!settings) return;
    setDraft({ ...settings, ...patch });
    if (timer.current) clearTimeout(timer.current);
    if (delay === 0) void send(patch);
    else {
      setSave("saving");
      timer.current = setTimeout(() => void send(patch), delay);
    }
  }

  function changeDetail(key: DetailKey, value: string) {
    if (!settings) return;
    const clinic = { ...settings.clinic, [key]: value };
    setDraft({ ...settings, clinic });
    const ok = clinicDetailsSchema.shape[key].safeParse(value).success;
    setInvalid(ok ? null : key);
    if (timer.current) clearTimeout(timer.current);
    if (!ok) return setSave("error");
    setSave("saving");
    timer.current = setTimeout(() => void send({ clinic }), 700);
  }

  if (!settings)
    return load.loading ? (
      <div className={styles.settingsCard} aria-busy="true">
        <Skeleton shape="block" count={4} />
      </div>
    ) : (
      <EmptyState title={tC("errorTitle")} text={tC("errorBody")} />
    );

  const stepper = (
    key: "bookingWindowWeeks" | "cutoffHours",
    min: number,
    max: number,
    step: number,
  ) => (
    <div className={styles.settingsStepper} role="group" aria-label={t(`${key}.label`)}>
      <button
        type="button"
        className={styles.settingsStep}
        aria-label={t("less")}
        disabled={settings[key] <= min}
        onClick={() => change({ [key]: settings[key] - step })}
      >
        <Icon icon={Minus} size="sm" />
      </button>
      <output className={styles.settingsValue} aria-live="polite">
        {t(`${key}.value`, { count: settings[key] })}
      </output>
      <button
        type="button"
        className={styles.settingsStep}
        aria-label={t("more")}
        disabled={settings[key] >= max}
        onClick={() => change({ [key]: settings[key] + step })}
      >
        <Icon icon={Plus} size="sm" />
      </button>
    </div>
  );

  return (
    <div className={styles.settings}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={
          <p
            className={clsx(styles.settingsSaved, save === "error" && styles.settingsSavedIsError)}
            role="status"
          >
            {t(`save.${save}`)}
          </p>
        }
      />
      <div className={styles.settingsLayout}>
        <nav className={styles.settingsNav} aria-label={t("navLabel")}>
          {SECTIONS.map((s) => (
            <a key={s} href={`#settings-${s}`} className={styles.settingsNavLink}>
              {t(`section.${s}`)}
            </a>
          ))}
        </nav>
        <div className={styles.settingsSections}>
          <section
            id="settings-details"
            className={styles.settingsCard}
            aria-labelledby="settings-details-title"
          >
            <h2 id="settings-details-title" className={styles.settingsTitle}>
              {t("section.details")}
            </h2>
            <div className={styles.settingsGrid}>
              {DETAILS.map((key) => (
                <label key={key} className={styles.settingsField}>
                  <span className={styles.settingsLabel}>{t(`field.${key}`)}</span>
                  <Input
                    value={settings.clinic[key]}
                    type={
                      key === "email"
                        ? "email"
                        : key === "phone" || key === "whatsapp"
                          ? "tel"
                          : "text"
                    }
                    dir={key === "phone" || key === "whatsapp" ? "ltr" : undefined}
                    invalid={invalid === key}
                    aria-describedby={invalid === key ? "settings-detail-error" : undefined}
                    onChange={(e) => changeDetail(key, e.target.value)}
                  />
                  {invalid === key ? (
                    <span id="settings-detail-error" className={styles.settingsError}>
                      {t("fieldError")}
                    </span>
                  ) : null}
                </label>
              ))}
            </div>
          </section>
          <section
            id="settings-website"
            className={styles.settingsCard}
            aria-labelledby="settings-website-title"
          >
            <h2 id="settings-website-title" className={styles.settingsTitle}>
              {t("section.website")}
            </h2>
            {(["showBeforeAfter", "showTestimonials"] as const).map((key) => (
              <div key={key} className={clsx(styles.settingsRow, styles.settingsRowIsToggle)}>
                <Toggle
                  tone="sage"
                  label={t(`${key}.label`)}
                  hint={t(`${key}.hint`)}
                  checked={settings[key]}
                  onChange={(e) => change({ [key]: e.target.checked })}
                />
              </div>
            ))}
            {settings.showBeforeAfter || settings.showTestimonials ? (
              <p className={styles.settingsDemo}>
                <strong>{t("demoTitle")}</strong> {t("demoText")}
              </p>
            ) : null}
          </section>
          <section
            id="settings-booking"
            className={styles.settingsCard}
            aria-labelledby="settings-booking-title"
          >
            <h2 id="settings-booking-title" className={styles.settingsTitle}>
              {t("section.booking")}
            </h2>
            <div className={styles.settingsRow}>
              <div>
                <p className={styles.settingsRowTitle}>{t("bookingWindowWeeks.label")}</p>
                <p className={styles.settingsMuted}>{t("bookingWindowWeeks.hint")}</p>
              </div>
              {stepper("bookingWindowWeeks", 2, 12, 1)}
            </div>
            <div className={styles.settingsRow}>
              <div>
                <p className={styles.settingsRowTitle}>{t("cutoffHours.label")}</p>
                <p className={styles.settingsMuted}>{t("cutoffHours.hint")}</p>
              </div>
              {stepper("cutoffHours", 2, 72, 2)}
            </div>
            <div className={styles.settingsRow}>
              <div>
                <p className={styles.settingsRowTitle}>{t("sameDay.label")}</p>
                <p className={styles.settingsMuted}>{t("sameDay.hint")}</p>
              </div>
              <span className={styles.settingsLocked}>{t("sameDay.locked")}</span>
            </div>
          </section>
          <section
            id="settings-reminders"
            className={styles.settingsCard}
            aria-labelledby="settings-reminders-title"
          >
            <h2 id="settings-reminders-title" className={styles.settingsTitle}>
              {t("section.reminders")}
            </h2>
            <div className={styles.settingsRow}>
              <div>
                <p className={styles.settingsRowTitle}>{t("when.label")}</p>
                <p className={styles.settingsMuted}>{t("when.hint")}</p>
              </div>
              <div className={styles.settingsChips} role="radiogroup" aria-label={t("when.label")}>
                {(["twoDays", "dayBefore", "both"] as ReminderTiming[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={settings.reminderTiming === k}
                    className={clsx(
                      styles.settingsChip,
                      settings.reminderTiming === k && styles.settingsChipIsOn,
                    )}
                    onClick={() => change({ reminderTiming: k })}
                  >
                    {t(`when.${k}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.settingsRow}>
              <div>
                <p className={styles.settingsRowTitle}>{t("how.label")}</p>
                <p className={styles.settingsMuted}>{t("how.hint")}</p>
              </div>
              <strong>{t("how.value")}</strong>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
