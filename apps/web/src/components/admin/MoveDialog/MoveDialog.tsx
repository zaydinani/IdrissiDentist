"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { AppointmentRow } from "@template-dental/shared/schemas/admin";
import type { Locale } from "@/brand.config";
import { toClinicDate, zonedToUtc } from "@/lib/utils/dates";
import { api } from "@/lib/admin/client";
import { clinicDay, clinicTime, dayLabel, minutesBetween } from "@/lib/admin/format";
import { startTimes, type Gap } from "@/lib/admin/slots";
import { Button } from "@/components/ui/Button/Button";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { useToast } from "@/components/ui/Toast/Toast";
import { Dialog } from "../Dialog/Dialog";
import { Notice } from "../Notice/Notice";
import styles from "./MoveDialog.module.scss";

export interface MoveDialogProps {
  visit: AppointmentRow;
  /** From a drag in the agenda: the new time is already chosen, the dialog only confirms. */
  target?: { date: string; time: string };
  onClose: () => void;
  onDone: () => void;
}

/** Move a visit to another free time. The patient is told by WhatsApp (link after saving). */
export function MoveDialog({ visit, target, onClose, onDone }: MoveDialogProps) {
  const t = useTranslations("admin.move");
  const tA = useTranslations("admin.actions");
  const tE = useTranslations("admin.errors");
  const toast = useToast();
  const locale = useLocale() as Locale;
  const duration = minutesBetween(visit.startsAt, visit.endsAt);
  const [date, setDate] = useState(target?.date ?? clinicDay(visit.startsAt));
  const [time, setTime] = useState(target?.time ?? "");
  const gapsKey = target
    ? null
    : `/admin/free-times?date=${date}&practitionerId=${visit.practitionerId}&minutes=${duration}`;
  const [found, setFound] = useState<{ key: string; gaps: Gap[] } | null>(null);
  const gaps = found && found.key === gapsKey ? found.gaps : null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gapsKey) return;
    let live = true;
    void api<{ gaps: Gap[] }>(gapsKey).then((res) => {
      if (live) setFound({ key: gapsKey, gaps: res.data?.gaps ?? [] });
    });
    return () => {
      live = false;
    };
  }, [gapsKey]);

  const times = gaps ? startTimes(gaps, duration) : [];
  const from = `${dayLabel(clinicDay(visit.startsAt), locale, "short")}, ${clinicTime(visit.startsAt)}`;
  const to = time ? `${dayLabel(date, locale, "short")}, ${time}` : null;

  async function save() {
    if (!time) return;
    setBusy(true);
    setError(null);
    const res = await api(`/admin/appointments/${visit.id}/move`, {
      method: "POST",
      body: { startsAt: zonedToUtc(date, time).toISOString() },
    });
    setBusy(false);
    if (res.ok) {
      if (to) toast.show(t("moved", { to }));
      onDone();
      onClose();
      return;
    }
    const key = res.error === "slotTaken" ? "overlap" : res.error;
    setError(
      key &&
        ["overlap", "outsideHours", "clinicClosed", "closure", "notWorking", "past"].includes(key)
        ? tE(key as "overlap")
        : tE("generic"),
    );
  }

  return (
    <Dialog
      title={t("title", { name: visit.patient.childFirstName ?? visit.patient.fullName })}
      lead={t("lead", { from })}
      closeLabel={tA("close")}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {tA("keep")}
          </Button>
          <Button onClick={() => void save()} loading={busy} disabled={!time || busy}>
            {to ? t("confirm", { to }) : t("pick")}
          </Button>
        </>
      }
    >
      <div className={styles.moveDialog}>
        {error ? (
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        ) : null}
        {target ? (
          <p className={styles.moveDialogSummary}>{t("summary", { from, to: to ?? "" })}</p>
        ) : (
          <>
            <Field id="move-date" label={t("day")}>
              {() => (
                <Input
                  id="move-date"
                  type="date"
                  value={date}
                  min={toClinicDate(new Date())}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTime("");
                  }}
                />
              )}
            </Field>
            <div role="group" aria-label={t("times")} className={styles.moveDialogTimes}>
              {gaps === null ? (
                <p className={styles.moveDialogHint}>{t("loading")}</p>
              ) : times.length === 0 ? (
                <p className={styles.moveDialogHint}>{t("none")}</p>
              ) : (
                times.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={slot === time}
                    className={clsx(
                      styles.moveDialogChip,
                      slot === time && styles.moveDialogChipIsActive,
                    )}
                    onClick={() => setTime(slot)}
                  >
                    {slot}
                  </button>
                ))
              )}
            </div>
          </>
        )}
        <p className={styles.moveDialogHint}>{t("whatsapp")}</p>
      </div>
    </Dialog>
  );
}
