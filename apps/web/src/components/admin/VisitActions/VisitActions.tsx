"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { MessageCircle, MoreHorizontal, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { nextForwardStep } from "@template-dental/shared/status";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";
import { Link } from "@/lib/i18n/navigation";
import { telHref, whatsappHref } from "@/lib/utils/phone";
import { api } from "@/lib/admin/client";
import { clinicDay, clinicTime, dayLabel, toE164 } from "@/lib/admin/format";
import { Icon } from "@/components/ui/Icon/Icon";
import { useToast } from "@/components/ui/Toast/Toast";
import { CancelDialog } from "../CancelDialog/CancelDialog";
import { MoveDialog } from "../MoveDialog/MoveDialog";
import styles from "./VisitActions.module.scss";

export interface VisitActionsProps {
  visit: AppointmentRow;
  onChanged: () => void;
  /** Hide the "…" menu (compact rows). */
  compact?: boolean;
}

const forwardLabel = { confirmed: "confirm", active: "arrived", completed: "done" } as const;

/** The one next step as a button, WhatsApp and Call, and the rest in a small menu. */
export function VisitActions({ visit, onChanged, compact = false }: VisitActionsProps) {
  const t = useTranslations("admin.actions");
  const tS = useTranslations("admin.status");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [dialog, setDialog] = useState<"cancel" | "move" | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const next = nextForwardStep(visit.status);
  const open =
    visit.status === "pending" || visit.status === "confirmed" || visit.status === "active";
  const name = visit.patient.childFirstName
    ? `${visit.patient.childFirstName} (${visit.patient.fullName})`
    : visit.patient.fullName;
  const phone = toE164(visit.patient.phone);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === "Escape"
          : !menuRef.current?.contains(e.target as Node)
      )
        setMenu(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menu]);

  async function setStatus(status: "confirmed" | "active" | "completed" | "no_show") {
    setBusy(true);
    setMenu(false);
    const res = await api(`/admin/appointments/${visit.id}/status`, {
      method: "POST",
      body: { status },
    });
    setBusy(false);
    if (res.ok) {
      toast.show(`${name}: ${tS(status)}`);
      onChanged();
    } else toast.show(t("failed"), "error");
  }

  const when = `${dayLabel(clinicDay(visit.startsAt), locale, "short")}, ${clinicTime(visit.startsAt)}`;
  const isPrimary = next === "confirmed" || next === "active";

  return (
    <div className={styles.visitActions}>
      {next && next in forwardLabel ? (
        <button
          type="button"
          className={clsx(
            styles.visitActionsMain,
            isPrimary ? styles.visitActionsMainIsClay : styles.visitActionsMainIsInk,
          )}
          onClick={() => void setStatus(next as "confirmed")}
          disabled={busy}
          aria-label={`${t(forwardLabel[next as keyof typeof forwardLabel])} · ${name}`}
        >
          {t(forwardLabel[next as keyof typeof forwardLabel])}
        </button>
      ) : null}
      {open && visit.status !== "active" ? (
        <>
          <a
            className={styles.visitActionsIcon}
            href={whatsappHref(phone)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("whatsappTo", { name })}
          >
            <Icon icon={MessageCircle} size="sm" />
          </a>
          <a
            className={styles.visitActionsIcon}
            href={telHref(phone)}
            aria-label={t("callTo", { name })}
          >
            <Icon icon={Phone} size="sm" />
          </a>
        </>
      ) : null}
      {!compact && (visit.status === "pending" || visit.status === "confirmed") ? (
        <div className={styles.visitActionsMenuWrap} ref={menuRef}>
          <button
            type="button"
            className={styles.visitActionsMore}
            aria-expanded={menu}
            aria-haspopup="true"
            onClick={() => setMenu((v) => !v)}
            aria-label={t("more", { name })}
          >
            <Icon icon={MoreHorizontal} size="sm" />
          </button>
          {menu ? (
            <ul className={styles.visitActionsMenu}>
              <li>
                <Link className={styles.visitActionsItem} href={`/admin/appointments/${visit.id}`}>
                  {t("open")}
                </Link>
              </li>
              {open ? (
                <li>
                  <button
                    type="button"
                    className={styles.visitActionsItem}
                    onClick={() => {
                      setMenu(false);
                      setDialog("move");
                    }}
                  >
                    {t("move")}
                  </button>
                </li>
              ) : null}
              {visit.status === "confirmed" ? (
                <li>
                  <button
                    type="button"
                    className={styles.visitActionsItem}
                    onClick={() => void setStatus("no_show")}
                  >
                    {t("noShow")}
                  </button>
                </li>
              ) : null}
              {open ? (
                <li>
                  <button
                    type="button"
                    className={clsx(styles.visitActionsItem, styles.visitActionsItemIsDanger)}
                    onClick={() => {
                      setMenu(false);
                      setDialog("cancel");
                    }}
                  >
                    {t("cancel")}
                  </button>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      ) : null}
      {dialog === "cancel" ? (
        <CancelDialog
          appointmentId={visit.id}
          patientName={name}
          when={when}
          onClose={() => setDialog(null)}
          onDone={onChanged}
        />
      ) : null}
      {dialog === "move" ? (
        <MoveDialog visit={visit} onClose={() => setDialog(null)} onDone={onChanged} />
      ) : null}
    </div>
  );
}
