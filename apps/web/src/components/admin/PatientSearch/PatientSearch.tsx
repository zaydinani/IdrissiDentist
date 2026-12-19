"use client";

import { useEffect, useId, useRef, useState } from "react";
import clsx from "clsx";
import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";
import { useRouter } from "@/lib/i18n/navigation";
import { api, withLocale } from "@/lib/admin/client";
import { clinicDay, clinicTime, dayLabel } from "@/lib/admin/format";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./PatientSearch.module.scss";

/**
 * Patient search in the top bar (combobox pattern). "/" anywhere focuses it; arrows move
 * through the results; Enter opens the visit.
 */
export function PatientSearch() {
  const t = useTranslations("admin.shell");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  // Results are stored with the term they answer; anything else means "still searching".
  const [found, setFound] = useState<{ term: string; items: AppointmentRow[] }>({
    term: "",
    items: [],
  });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const term = q.trim();
  const items = found.term === term ? found.items : [];
  const loading = term.length >= 2 && found.term !== term;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable='true']");
      if (event.key === "/" && !typing) {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (term.length < 2) return;
    const timer = window.setTimeout(async () => {
      const res = await api<{ items: AppointmentRow[] }>(
        withLocale(`/admin/search?q=${encodeURIComponent(term)}`, locale),
      );
      setFound({ term, items: res.data?.items ?? [] });
      setActive(-1);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [term, locale]);

  function go(item: AppointmentRow) {
    setOpen(false);
    setQ("");
    router.push(`/admin/appointments/${item.id}`);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (event.key === "Enter" && active >= 0 && items[active]) {
      event.preventDefault();
      go(items[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const listId = `${id}-results`;
  const showList = open && term.length >= 2;

  return (
    <div className={styles.patientSearch}>
      <label htmlFor={`${id}-input`} className={styles.patientSearchLabel}>
        {t("searchLabel")}
      </label>
      <Icon icon={Search} size="sm" className={styles.patientSearchIcon} />
      <input
        ref={input}
        id={`${id}-input`}
        className={styles.patientSearchInput}
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        placeholder={t("search")}
        autoComplete="off"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKeyDown}
        aria-keyshortcuts="/"
      />
      <kbd className={styles.patientSearchKey} aria-hidden="true">
        /
      </kbd>
      {showList ? (
        <ul
          id={listId}
          role="listbox"
          className={styles.patientSearchList}
          aria-label={t("searchLabel")}
        >
          {loading && items.length === 0 ? (
            <li className={styles.patientSearchEmpty} role="presentation">
              {t("searchLoading")}
            </li>
          ) : items.length === 0 ? (
            <li className={styles.patientSearchEmpty} role="presentation">
              {t("searchEmpty", { q: term })}
            </li>
          ) : (
            items.map((item, i) => (
              <li
                key={item.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={clsx(
                  styles.patientSearchOption,
                  i === active && styles.patientSearchOptionIsActive,
                )}
                onMouseDown={(e) => {
                  e.preventDefault();
                  go(item);
                }}
              >
                <span className={styles.patientSearchName}>
                  {item.patient.childFirstName
                    ? `${item.patient.childFirstName} · ${item.patient.fullName}`
                    : item.patient.fullName}
                </span>
                <span className={styles.patientSearchMeta} dir="auto">
                  {dayLabel(clinicDay(item.startsAt), locale, "short")} ·{" "}
                  {clinicTime(item.startsAt)} · {item.serviceName} ·{" "}
                  <bdi dir="ltr">{item.patient.phone}</bdi>
                </span>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
