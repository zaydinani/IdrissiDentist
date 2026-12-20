"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { canTransition } from "@template-dental/shared/status";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { AppointmentStatus } from "@/lib/data/schemas";
import type { Locale } from "@/brand.config";
import { Link } from "@/lib/i18n/navigation";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { api, useAdminData } from "@/lib/admin/client";
import { clinicDay, clinicTime, dateTimeLabel, dayLabel, toE164 } from "@/lib/admin/format";
import { Icon } from "@/components/ui/Icon/Icon";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { useToast } from "@/components/ui/Toast/Toast";
import { useShell } from "../AdminShell/shell-context";
import { CancelDialog } from "../CancelDialog/CancelDialog";
import { EmptyState } from "../EmptyState/EmptyState";
import { MoveDialog } from "../MoveDialog/MoveDialog";
import { StatusChip } from "../StatusChip/StatusChip";
import { VisitHistory, type VisitEvent } from "./VisitHistory";
import styles from "./AppointmentDetail.module.scss";

interface DetailData {
  visit: AppointmentRow;
  createdAt: string;
  consentAt: string;
  visitNumber: number;
  movedFrom: { from: string | null; byPatient: boolean } | null;
  events: VisitEvent[];
  pastVisits: AppointmentRow[];
}

const STEPS: { to: AppointmentStatus; key: "confirm" | "arrived" | "done" | "noShow" }[] = [
  { to: "confirmed", key: "confirm" },
  { to: "active", key: "arrived" },
  { to: "completed", key: "done" },
];

function ordinal(n: number, locale: Locale) {
  if (locale !== "en") return String(n);
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}

/** One visit: status changes, move, cancel with reason, history, notes and past visits. */
export function AppointmentDetail({ id }: { id: string }) {
  const t = useTranslations("admin.detail");
  const tS = useTranslations("admin.status");
  const tA = useTranslations("admin.actions");
  const tC = useTranslations("admin.common");
  const tL = useTranslations("admin.today.languages");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const { version, changed } = useShell();
  const detail = useAdminData<DetailData>(`/admin/appointments/${id}?v=${version}`);
  const [dialog, setDialog] = useState<"move" | "cancel" | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [noteState, setNoteState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const d = detail.data;

  if (!d && detail.loading) {
    return (
      <div className={styles.detail} aria-busy="true">
        <Skeleton shape="title" />
        <Skeleton shape="block" count={3} />
      </div>
    );
  }
  if (!d) {
    return (
      <EmptyState
        title={detail.status === 404 ? t("notFoundTitle") : tC("errorTitle")}
        text={detail.status === 404 ? t("notFoundText") : tC("errorBody")}
        action={<Link href="/admin/appointments">{t("back")}</Link>}
      />
    );
  }

  const v = d.visit;
  const name = v.patient.childFirstName ?? v.patient.fullName;
  const [first, ...rest] = name.split(" ");
  const phone = toE164(v.patient.phone);
  const date = clinicDay(v.startsAt);
  const open = v.status === "pending" || v.status === "confirmed" || v.status === "active";
  const staffNote = note ?? v.staffNote ?? "";

  async function setStatus(to: AppointmentStatus) {
    setBusy(true);
    const res = await api(`/admin/appointments/${v.id}/status`, {
      method: "POST",
      body: { status: to },
    });
    setBusy(false);
    if (res.ok) {
      toast.show(t("statusChanged", { status: tS(to) }));
      changed();
    } else toast.show(res.status === 409 ? tC("invalidTransition") : tA("failed"), "error");
  }

  async function saveNote() {
    if (note === null || note === (v.staffNote ?? "")) return;
    setNoteState("saving");
    const res = await api(`/admin/appointments/${v.id}/note`, { method: "PATCH", body: { note } });
    setNoteState(res.ok ? "saved" : "error");
    if (res.ok) detail.setData({ ...d!, visit: { ...v, staffNote: note } });
  }

  const moved = d.movedFrom?.from
    ? t(d.movedFrom.byPatient ? "movedByPatient" : "movedByDesk", {
        from: dateTimeLabel(d.movedFrom.from, locale),
      })
    : null;

  return (
    <div className={styles.detail}>
      <Link href="/admin/appointments" className={styles.detailBack}>
        <Icon icon={ArrowLeft} size="sm" className={styles.detailBackIcon} />
        {t("back")}
      </Link>
      <header className={styles.detailHead}>
        <div className={styles.detailHeadText}>
          <StatusChip status={v.status} label={tS(v.status)} className={styles.detailChip} />
          <h1 className={styles.detailName}>
            {first}{" "}
            {rest.length ? <em className={styles.detailNameWord}>{rest.join(" ")}</em> : null}
          </h1>
          <p className={styles.detailMeta}>
            {t("meta", {
              ref: v.reference,
              via: v.source === "online" ? t("bookedOnline") : t("bookedPhone"),
              date: dayLabel(d.createdAt.slice(0, 10), locale, "short").replace(/^\S+\s/, ""),
              n: ordinal(d.visitNumber, locale),
            })}
            {v.patient.childFirstName ? ` · ${tC("bookedBy", { name: v.patient.fullName })}` : null}
          </p>
        </div>
        <div className={styles.detailContact}>
          <a
            className={clsx(styles.detailPill, styles.detailPillIsSage)}
            href={whatsappHref(phone)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {tA("whatsapp")}
          </a>
          <a className={styles.detailPill} href={telHref(phone)}>
            {tA("call")}
          </a>
        </div>
      </header>
      <div className={styles.detailGrid}>
        <div className={styles.detailMain}>
          <section className={styles.detailWhen} data-scheme="ink" aria-label={t("whenLabel")}>
            <p className={styles.detailDate} data-scheme="clay" aria-hidden="true">
              <span className={styles.detailDateDow}>{dayLabel(date, locale, "dow")}</span>
              <span className={styles.detailDateDay}>{Number(date.slice(8))}</span>
              <span className={styles.detailDateMonth}>
                {new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(
                  new Date(`${date}T12:00:00Z`),
                )}
              </span>
            </p>
            <div className={styles.detailWhenText}>
              <p className={styles.detailTime}>
                <span className={styles.detailHidden}>{dayLabel(date, locale, "long")}, </span>
                {clinicTime(v.startsAt)} – {clinicTime(v.endsAt)}
              </p>
              <p className={styles.detailWhenLine}>
                {v.serviceName} · {v.practitionerName}
              </p>
              {moved ? <p className={styles.detailWhenSmall}>{moved}</p> : null}
              {v.cancelReason ? (
                <p className={styles.detailWhenSmall}>
                  {t("cancelReason", { reason: v.cancelReason })}
                </p>
              ) : null}
            </div>
          </section>
          <section className={styles.detailCard} aria-labelledby="detail-status">
            <h2 id="detail-status" className={styles.detailTitle}>
              {t("changeStatus")}
            </h2>
            <div className={styles.detailActions}>
              {STEPS.filter((s) => s.to !== "confirmed" || v.status === "pending").map((s) => {
                const allowed = canTransition(v.status, s.to);
                const primary =
                  allowed &&
                  (s.to === "active" ||
                    s.to === "confirmed" ||
                    (s.to === "completed" && v.status === "active"));
                return (
                  <button
                    key={s.to}
                    type="button"
                    className={clsx(styles.detailAction, primary && styles.detailActionIsPrimary)}
                    disabled={!allowed || busy}
                    onClick={() => void setStatus(s.to)}
                  >
                    {tA(s.key)}
                  </button>
                );
              })}
              <button
                type="button"
                className={styles.detailAction}
                disabled={!open || v.status === "active"}
                onClick={() => setDialog("move")}
              >
                {tA("move")}
              </button>
              <button
                type="button"
                className={styles.detailAction}
                disabled={!canTransition(v.status, "no_show") || busy}
                onClick={() => void setStatus("no_show")}
              >
                {tA("noShow")}
              </button>
              <button
                type="button"
                className={styles.detailAction}
                disabled={!canTransition(v.status, "cancelled")}
                onClick={() => setDialog("cancel")}
              >
                {tA("cancel")}
              </button>
            </div>
            <p className={styles.detailHint}>{t("statusHint")}</p>
          </section>
          <VisitHistory events={d.events} serviceName={v.serviceName} />
        </div>
        <aside className={styles.detailAside}>
          <section className={styles.detailCard} aria-labelledby="detail-patient">
            <h2 id="detail-patient" className={styles.detailEyebrow}>
              {t("patient")}
            </h2>
            <dl className={styles.detailRows}>
              <div className={styles.detailRow}>
                <dt>{t("phone")}</dt>
                <dd className={styles.detailValue}>
                  <bdi dir="ltr">{formatPhone(phone)}</bdi>
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t("email")}</dt>
                <dd className={styles.detailValueSoft}>{v.patient.email ?? tC("notGiven")}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t("reminders")}</dt>
                <dd className={styles.detailValueSoft}>
                  {t("remindersValue", { language: tL(v.patient.reminderLocale) })}
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t("consent")}</dt>
                <dd className={styles.detailValueSoft}>
                  {t("consentGiven", {
                    date: dayLabel(d.consentAt.slice(0, 10), locale, "short").replace(/^\S+\s/, ""),
                  })}
                </dd>
              </div>
            </dl>
          </section>
          {v.patientNote ? (
            <section
              className={styles.detailNote}
              data-scheme="sage"
              aria-labelledby="detail-pnote"
            >
              <h2 id="detail-pnote" className={styles.detailEyebrow}>
                {t("patientNote")}
              </h2>
              <blockquote className={styles.detailQuote}>“{v.patientNote}”</blockquote>
            </section>
          ) : null}
          <section className={styles.detailCard} aria-labelledby="detail-snote">
            <h2 id="detail-snote" className={styles.detailEyebrow}>
              <label htmlFor="staff-note">{t("staffNote")}</label>
            </h2>
            <textarea
              id="staff-note"
              className={styles.detailTextarea}
              rows={4}
              maxLength={500}
              placeholder={t("staffNotePlaceholder")}
              value={staffNote}
              onChange={(e) => {
                setNote(e.target.value);
                setNoteState("idle");
              }}
              onBlur={() => void saveNote()}
            />
            <p className={styles.detailHint} role="status">
              {noteState === "saving"
                ? tA("saving")
                : noteState === "saved"
                  ? tC("saved")
                  : noteState === "error"
                    ? tC("notSaved")
                    : t("staffNoteHint")}
            </p>
          </section>
          <section className={styles.detailCard} aria-labelledby="detail-past">
            <h2 id="detail-past" className={styles.detailEyebrow}>
              {t("pastVisits")}
            </h2>
            {d.pastVisits.length === 0 ? (
              <p className={styles.detailHint}>{t("firstVisit")}</p>
            ) : (
              <ul className={styles.detailPast}>
                {d.pastVisits.map((p) => (
                  <li key={p.id} className={styles.detailPastRow}>
                    <Link href={`/admin/appointments/${p.id}`} className={styles.detailPastLink}>
                      {dayLabel(clinicDay(p.startsAt), locale, "full")} · {p.serviceName}
                    </Link>
                    <span className={styles.detailValueSoft}>{tS(p.status)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
      {dialog === "move" ? (
        <MoveDialog visit={v} onClose={() => setDialog(null)} onDone={changed} />
      ) : null}
      {dialog === "cancel" ? (
        <CancelDialog
          appointmentId={v.id}
          patientName={name}
          when={`${dayLabel(date, locale, "short")}, ${clinicTime(v.startsAt)}`}
          onClose={() => setDialog(null)}
          onDone={changed}
        />
      ) : null}
    </div>
  );
}
