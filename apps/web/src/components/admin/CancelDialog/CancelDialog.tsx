"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { api } from "@/lib/admin/client";
import { Button } from "@/components/ui/Button/Button";
import { Field } from "@/components/ui/Field/Field";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import { useToast } from "@/components/ui/Toast/Toast";
import { Dialog } from "../Dialog/Dialog";
import { Notice } from "../Notice/Notice";
import styles from "./CancelDialog.module.scss";

export interface CancelDialogProps {
  appointmentId: string;
  patientName: string;
  when: string;
  onClose: () => void;
  onDone: () => void;
}

/** Cancel with a reason (kept in the history and Activity). */
export function CancelDialog({
  appointmentId,
  patientName,
  when,
  onClose,
  onDone,
}: CancelDialogProps) {
  const t = useTranslations("admin.cancel");
  const tA = useTranslations("admin.actions");
  const tS = useTranslations("admin.status");
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reason.trim().length < 2) {
      setError(t("needReason"));
      return;
    }
    setBusy(true);
    const res = await api(`/admin/appointments/${appointmentId}/cancel`, {
      method: "POST",
      body: { reason: reason.trim() },
    });
    setBusy(false);
    if (res.ok) {
      toast.show(`${patientName}: ${tS("cancelled")}`);
      onDone();
      onClose();
    } else setError(res.status === 409 ? t("cantCancel") : t("failed"));
  }

  return (
    <Dialog
      title={t("title", { name: patientName })}
      lead={when}
      closeLabel={tA("close")}
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate className={styles.cancelDialog}>
        {/* A missing reason shows on the field itself; the notice is for server answers. */}
        {error && error !== t("needReason") ? (
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        ) : null}
        <Field
          id="cancel-reason"
          label={t("reason")}
          hint={t("reasonHint")}
          error={error && reason.trim().length < 2 ? t("needReason") : undefined}
        >
          {({ describedBy, invalid }) => (
            <Textarea
              id="cancel-reason"
              rows={3}
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
        <div className={styles.cancelDialogActions}>
          <Button type="button" variant="secondary" onClick={onClose}>
            {tA("keep")}
          </Button>
          <Button type="submit" variant="strong" loading={busy} disabled={busy}>
            {t("submit")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
