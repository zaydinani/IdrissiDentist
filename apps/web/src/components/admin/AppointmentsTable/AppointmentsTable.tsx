"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { AppointmentStatus } from "@/lib/data/schemas";
import type { Locale } from "@/brand.config";
import { Link } from "@/lib/i18n/navigation";
import { formatPhone } from "@/lib/utils/phone";
import { useAdminData } from "@/lib/admin/client";
import { clinicDay, clinicTime, dayLabel, minutesBetween, toE164 } from "@/lib/admin/format";
import { Icon } from "@/components/ui/Icon/Icon";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { can, useShell } from "../AdminShell/shell-context";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import { StatusChip } from "../StatusChip/StatusChip";
import bar from "../FilterBar/FilterBar.module.scss";
import styles from "./AppointmentsTable.module.scss";

export interface ListFilters {
  q: string;
  from: string;
  to: string;
  dentist: string;
  status: AppointmentStatus | "";
  page: number;
}

interface ListData {
  total: number;
  page: number;
  pageSize: number;
  counts: Record<string, number>;
  items: AppointmentRow[];
}

const STATUSES: AppointmentStatus[] = ["pending", "confirmed", "completed", "cancelled", "no_show"];

function query(f: ListFilters) {
  const q = new URLSearchParams();
  if (f.q) q.set("q", f.q);
  if (f.from) q.set("from", f.from);
  if (f.to) q.set("to", f.to);
  if (f.dentist && f.dentist !== "both") q.set("practitionerId", f.dentist);
  if (f.status) q.set("status", f.status);
  return q;
}

/** All bookings: search, date range, dentist and status filters with counts, pages of 12, CSV. */
export function AppointmentsTable({
  initial,
  dentists,
}: {
  initial: ListFilters;
  dentists: { id: string; shortName: string }[];
}) {
  const t = useTranslations("admin.appointments");
  const tS = useTranslations("admin.status");
  const tV = useTranslations("admin.via");
  const tA = useTranslations("admin.actions");
  const tC = useTranslations("admin.common");
  const locale = useLocale() as Locale;
  const { user, version } = useShell();
  const [filters, setFilters] = useState(initial);
  const [term, setTerm] = useState(initial.q);
  const [rangeOpen, setRangeOpen] = useState(false);

  const params = query(filters);
  params.set("page", String(filters.page));
  const list = useAdminData<ListData>(`/admin/appointments?${params}&v=${version}`);
  const d = list.data;

  function update(next: Partial<ListFilters>) {
    const merged = { ...filters, page: 1, ...next };
    setFilters(merged);
    const url = query(merged);
    if (merged.page > 1) url.set("page", String(merged.page));
    if (merged.dentist !== "both") url.set("dentist", merged.dentist);
    url.delete("practitionerId");
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${url.size ? `?${url}` : ""}`,
    );
  }

  const pages = d ? Math.max(1, Math.ceil(d.total / d.pageSize)) : 1;
  const rangeLabel =
    filters.from || filters.to
      ? `${filters.from ? dayLabel(filters.from, locale, "short").replace(/^\S+\s/, "") : "…"} – ${filters.to ? dayLabel(filters.to, locale, "short").replace(/^\S+\s/, "") : "…"}`
      : t("allDates");

  return (
    <div className={styles.appointments}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={
          can.exportCsv(user) ? (
            <a
              className={bar.filterBarExport}
              href={`/api/admin/appointments/export.csv?${query(filters)}`}
              download
            >
              {tA("exportCsv")}
            </a>
          ) : null
        }
      />
      <form
        className={bar.filterBarFilters}
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: term.trim() });
        }}
      >
        <label className={bar.filterBarSearch}>
          <span className={styles.appointmentsHidden}>{t("searchLabel")}</span>
          <Icon icon={Search} size="sm" className={bar.filterBarSearchIcon} />
          <input
            type="search"
            className={bar.filterBarInput}
            placeholder={t("searchPlaceholder")}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            onBlur={() => term.trim() !== filters.q && update({ q: term.trim() })}
          />
        </label>
        <div className={bar.filterBarRange}>
          <button
            type="button"
            className={bar.filterBarPicker}
            aria-expanded={rangeOpen}
            onClick={() => setRangeOpen((v) => !v)}
          >
            <Icon icon={CalendarDays} size="sm" />
            {rangeLabel}
          </button>
          {rangeOpen ? (
            <div className={bar.filterBarRangePanel}>
              <label className={bar.filterBarRangeField}>
                {t("from")}
                <input
                  type="date"
                  className={bar.filterBarDate}
                  value={filters.from}
                  onChange={(e) => update({ from: e.target.value })}
                />
              </label>
              <label className={bar.filterBarRangeField}>
                {t("to")}
                <input
                  type="date"
                  className={bar.filterBarDate}
                  value={filters.to}
                  min={filters.from || undefined}
                  onChange={(e) => update({ to: e.target.value })}
                />
              </label>
              <button
                type="button"
                className={bar.filterBarClear}
                onClick={() => update({ from: "", to: "" })}
              >
                {t("allDates")}
              </button>
            </div>
          ) : null}
        </div>
        {user.role !== "practitioner" ? (
          <label>
            <span className={styles.appointmentsHidden}>{t("dentistLabel")}</span>
            <select
              className={bar.filterBarSelect}
              value={filters.dentist}
              onChange={(e) => update({ dentist: e.target.value })}
            >
              <option value="both">{t("bothDentists")}</option>
              {dentists.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </form>
      <div className={bar.filterBarStatuses} role="group" aria-label={t("statusLabel")}>
        {(["", ...STATUSES] as const).map((s) => (
          <button
            key={s || "all"}
            type="button"
            aria-pressed={filters.status === s}
            className={clsx(bar.filterBarStatus, filters.status === s && bar.filterBarStatusIsOn)}
            onClick={() => update({ status: s })}
          >
            {s ? tS(s) : t("all")}
            <span className={bar.filterBarCount}>{d ? (d.counts[s || "all"] ?? 0) : "–"}</span>
          </button>
        ))}
      </div>
      <section className={styles.appointmentsCard} aria-busy={list.loading}>
        {!d && list.loading ? (
          <div className={styles.appointmentsLoading}>
            <Skeleton shape="block" count={5} />
          </div>
        ) : !d || d.items.length === 0 ? (
          <EmptyState
            compact
            title={d ? t("emptyTitle") : tC("errorTitle")}
            text={d ? t("emptyText") : tC("errorBody")}
          />
        ) : (
          <table className={styles.appointmentsTable}>
            <caption className={styles.appointmentsHidden}>{t("caption")}</caption>
            <thead>
              <tr className={styles.appointmentsHead}>
                <th scope="col" className={styles.appointmentsTh}>
                  {t("when")}
                </th>
                <th scope="col" className={styles.appointmentsTh}>
                  {t("patient")}
                </th>
                <th scope="col" className={styles.appointmentsTh}>
                  {t("treatment")}
                </th>
                <th scope="col" className={styles.appointmentsTh}>
                  {t("dentist")}
                </th>
                <th scope="col" className={styles.appointmentsTh}>
                  {t("status")}
                </th>
                <th scope="col" className={styles.appointmentsTh}>
                  {t("via")}
                </th>
                <th scope="col" className={styles.appointmentsTh}>
                  <span className={styles.appointmentsHidden}>{tA("open")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {d.items.map((v, i) => (
                <tr
                  key={v.id}
                  className={styles.appointmentsRow}
                  style={{ "--row-index": i } as React.CSSProperties}
                >
                  <td className={styles.appointmentsCell} data-label={t("when")}>
                    <span className={styles.appointmentsStrong}>
                      {dayLabel(clinicDay(v.startsAt), locale, "short")}
                    </span>
                    <span className={styles.appointmentsMuted}>
                      {clinicTime(v.startsAt)} ·{" "}
                      {tC("min", { n: minutesBetween(v.startsAt, v.endsAt) })}
                    </span>
                  </td>
                  <td className={styles.appointmentsCell} data-label={t("patient")}>
                    <Link href={`/admin/appointments/${v.id}`} className={styles.appointmentsName}>
                      {v.patient.childFirstName
                        ? tC("child", {
                            name: `${v.patient.childFirstName} (${v.patient.fullName})`,
                          })
                        : v.patient.fullName}
                    </Link>
                    <bdi className={styles.appointmentsMuted} dir="ltr">
                      {formatPhone(toE164(v.patient.phone))}
                    </bdi>
                  </td>
                  <td className={styles.appointmentsCell} data-label={t("treatment")}>
                    {v.serviceName}
                  </td>
                  <td
                    className={clsx(styles.appointmentsCell, styles.appointmentsNowrap)}
                    data-label={t("dentist")}
                  >
                    {dentists.find((p) => p.id === v.practitionerId)?.shortName ??
                      v.practitionerName}
                  </td>
                  <td className={styles.appointmentsCell} data-label={t("status")}>
                    <StatusChip status={v.status} label={tS(v.status)} />
                  </td>
                  <td className={styles.appointmentsCell} data-label={t("via")}>
                    <span className={styles.appointmentsMuted}>{tV(`${v.source}Cap`)}</span>
                  </td>
                  <td className={styles.appointmentsCell}>
                    <Link
                      href={`/admin/appointments/${v.id}`}
                      className={styles.appointmentsArrow}
                      aria-label={`${tA("open")}: ${v.patient.fullName}`}
                      tabIndex={-1}
                    >
                      <Icon icon={ArrowRight} size="sm" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {d && d.total > 0 ? (
          <footer className={styles.appointmentsFoot}>
            <p className={styles.appointmentsMuted}>
              {tC("showing", {
                from: (d.page - 1) * d.pageSize + 1,
                to: Math.min(d.total, d.page * d.pageSize),
                total: d.total,
              })}
            </p>
            <nav className={styles.appointmentsPages} aria-label={t("pagesLabel")}>
              <button
                type="button"
                className={styles.appointmentsPage}
                disabled={d.page <= 1}
                onClick={() => update({ page: d.page - 1 })}
                aria-label={tC("previous")}
              >
                <Icon icon={ChevronLeft} size="sm" className={styles.appointmentsChevron} />
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === pages || Math.abs(n - d.page) <= 1)
                .map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-current={n === d.page ? "page" : undefined}
                    className={clsx(
                      styles.appointmentsPage,
                      n === d.page && styles.appointmentsPageIsOn,
                    )}
                    onClick={() => update({ page: n })}
                    aria-label={tC("page", { n })}
                  >
                    {n}
                  </button>
                ))}
              <button
                type="button"
                className={styles.appointmentsPage}
                disabled={d.page >= pages}
                onClick={() => update({ page: d.page + 1 })}
                aria-label={tC("next")}
              >
                <Icon icon={ChevronRight} size="sm" className={styles.appointmentsChevron} />
              </button>
            </nav>
          </footer>
        ) : null}
      </section>
    </div>
  );
}
