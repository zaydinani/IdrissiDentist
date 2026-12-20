"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check, Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { api, useAdminData } from "@/lib/admin/client";
import { Icon } from "@/components/ui/Icon/Icon";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { useToast } from "@/components/ui/Toast/Toast";
import { useShell } from "../AdminShell/shell-context";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import styles from "./ServicesBoard.module.scss";

interface Service {
  id: string;
  names: Record<Locale, string>;
  durationMinutes: number;
  bookableOnline: boolean;
  emergency: boolean;
  practitioners: { id: string; shortName: string }[];
}

const LANGS: Locale[] = ["en", "fr", "ar"];

/** What patients can book: names in three languages, length in 5-minute steps, online switch. */
export function ServicesBoard() {
  const t = useTranslations("admin.services");
  const tA = useTranslations("admin.actions");
  const tC = useTranslations("admin.common");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const { version, changed } = useShell();
  const list = useAdminData<{ services: Service[] }>(`/admin/services?v=${version}`);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const services = list.data?.services ?? [];
  const selected = services.find((s) => s.id === selectedId) ?? services[0] ?? null;
  const form = draft && draft.id === selected?.id ? draft : selected;
  // Starts from the latest draft, so quick clicks on the stepper never undo each other.
  const edit = (change: (s: Service) => Service) =>
    setDraft((prev) => {
      const base = prev && prev.id === selected?.id ? prev : selected;
      return base ? change(base) : prev;
    });

  async function save(s: Service) {
    const res = await api(`/admin/services/${s.id}`, {
      method: "PATCH",
      body: {
        names: s.names,
        durationMinutes: s.durationMinutes,
        bookableOnline: s.bookableOnline,
      },
    });
    if (res.ok) {
      list.setData({ services: services.map((x) => (x.id === s.id ? s : x)) });
      changed();
    }
    return res.ok;
  }

  async function toggleOnline(s: Service, on: boolean) {
    const ok = await save({ ...s, bookableOnline: on });
    toast.show(
      ok ? t(on ? "nowOnline" : "nowOffline", { name: s.names[locale] }) : tA("failed"),
      ok ? "success" : "error",
    );
  }

  async function submit() {
    if (!form) return;
    if (LANGS.some((l) => form.names[l].trim().length < 2)) {
      setError(t("namesRequired"));
      return;
    }
    setSaving(true);
    setError(null);
    const ok = await save(form);
    setSaving(false);
    if (ok) {
      setDraft(null);
      toast.show(tC("changesSaved"));
    } else setError(tA("failed"));
  }

  // The clinic's first dentist gets the blush chip, any other dentist the sage one.
  const lead = services[0]?.practitioners[0]?.id;
  const translated = (s: Service, l: Locale) =>
    s.names[l].trim() !== "" && s.names[l] !== s.names.en;

  return (
    <div className={styles.services}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={<p className={styles.servicesMuted}>{t("fixedNote")}</p>}
      />
      <div className={styles.servicesGrid}>
        <section className={styles.servicesCard} aria-busy={list.loading}>
          {!list.data && list.loading ? (
            <div className={styles.servicesPad}>
              <Skeleton shape="block" count={6} />
            </div>
          ) : !list.data ? (
            <EmptyState title={tC("errorTitle")} text={tC("errorBody")} />
          ) : (
            <table className={styles.servicesTable}>
              <caption className={styles.servicesHidden}>{t("caption")}</caption>
              <thead>
                <tr>
                  <th scope="col" className={styles.servicesTh}>
                    {t("treatment")}
                  </th>
                  <th scope="col" className={styles.servicesTh}>
                    {t("length")}
                  </th>
                  <th scope="col" className={styles.servicesTh}>
                    {t("who")}
                  </th>
                  <th scope="col" className={clsx(styles.servicesTh, styles.servicesEnd)}>
                    {t("online")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr
                    key={s.id}
                    className={clsx(
                      styles.servicesRow,
                      s.id === selected?.id && styles.servicesRowIsSelected,
                    )}
                  >
                    <th scope="row" className={styles.servicesCell}>
                      <button
                        type="button"
                        className={styles.servicesName}
                        aria-pressed={s.id === selected?.id}
                        onClick={() => (setSelectedId(s.id), setDraft(null), setError(null))}
                      >
                        {s.names[locale]}
                      </button>
                      <span className={styles.servicesLangs}>
                        {(["fr", "ar"] as const).map((l) => (
                          <span key={l} className={styles.servicesLang}>
                            {l.toUpperCase()}
                            {translated(s, l) ? (
                              <Icon icon={Check} size="sm" label={t("translated")} />
                            ) : (
                              <span className={styles.servicesMissing}>{t("missing")}</span>
                            )}
                          </span>
                        ))}
                      </span>
                    </th>
                    <td className={styles.servicesCell}>
                      {s.emergency ? t("callOnly") : tC("min", { n: s.durationMinutes })}
                    </td>
                    <td className={styles.servicesCell}>
                      <span className={styles.servicesWho}>
                        {s.emergency ? (
                          <span className={clsx(styles.servicesChip, styles.servicesChipIsSand)}>
                            {t("phoneFirst")}
                          </span>
                        ) : (
                          s.practitioners.map((p) => (
                            <span
                              key={p.id}
                              className={clsx(
                                styles.servicesChip,
                                p.id !== lead && styles.servicesChipIsSage,
                              )}
                            >
                              {p.shortName}
                            </span>
                          ))
                        )}
                      </span>
                    </td>
                    <td className={clsx(styles.servicesCell, styles.servicesEnd)}>
                      <span className={styles.servicesOnline}>
                        {s.emergency ? (
                          <span className={styles.servicesMuted}>{t("neverOnline")}</span>
                        ) : null}
                        <Toggle
                          tone="sage"
                          label={t("onlineFor", { name: s.names[locale] })}
                          hideLabel
                          checked={s.bookableOnline}
                          disabled={s.emergency}
                          onChange={(e) => void toggleOnline(s, e.target.checked)}
                        />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        {form ? (
          <form
            className={styles.servicesEdit}
            aria-labelledby="edit-title"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <h2 id="edit-title" className={styles.servicesEyebrow}>
              {t("edit")}
            </h2>
            {LANGS.map((l) => (
              <label key={l} className={styles.servicesField}>
                {t(`name.${l}`)}
                <input
                  className={styles.servicesInput}
                  dir={l === "ar" ? "rtl" : "ltr"}
                  lang={l}
                  maxLength={60}
                  value={form.names[l]}
                  onChange={(e) => {
                    const v = e.target.value;
                    edit((s) => ({ ...s, names: { ...s.names, [l]: v } }));
                  }}
                />
              </label>
            ))}
            {form.emergency ? (
              <p className={styles.servicesMuted}>{t("emergencyNote")}</p>
            ) : (
              <div className={styles.servicesField}>
                <span id="length-label">{t("length")}</span>
                <div className={styles.servicesStepper} role="group" aria-labelledby="length-label">
                  <button
                    type="button"
                    className={styles.servicesStep}
                    aria-label={t("shorter")}
                    disabled={form.durationMinutes <= 10}
                    onClick={() => edit((s) => ({ ...s, durationMinutes: s.durationMinutes - 5 }))}
                  >
                    <Icon icon={Minus} size="sm" />
                  </button>
                  <output className={styles.servicesMinutes} aria-live="polite">
                    {tC("min", { n: form.durationMinutes })}
                  </output>
                  <button
                    type="button"
                    className={styles.servicesStep}
                    aria-label={t("longer")}
                    disabled={form.durationMinutes >= 180}
                    onClick={() => edit((s) => ({ ...s, durationMinutes: s.durationMinutes + 5 }))}
                  >
                    <Icon icon={Plus} size="sm" />
                  </button>
                </div>
                <p className={styles.servicesMuted}>{t("lengthHint")}</p>
              </div>
            )}
            {error ? (
              <p className={styles.servicesError} role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className={styles.servicesSave} disabled={saving || !draft}>
              {saving ? tA("saving") : t("save")}
            </button>
            <p className={styles.servicesMuted}>{t("noPrices")}</p>
          </form>
        ) : null}
      </div>
    </div>
  );
}
