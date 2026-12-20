"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { api } from "@/lib/admin/client";
import { useToast } from "@/components/ui/Toast/Toast";
import type { DataRequest } from "./DataRequestsBoard";
import styles from "./DataRequestsBoard.module.scss";

/** Deleting booking data asks twice: a first click, then the typed reference. */
export function DeleteDataBox({ request, onDone }: { request: DataRequest; onDone: () => void }) {
  const t = useTranslations("admin.dataRequests.delete");
  const toast = useToast();
  const [stage, setStage] = useState<"idle" | "confirm" | "busy">("idle");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState(false);

  async function remove() {
    setStage("busy");
    const res = await api<{ patients: number; messages: number }>(
      `/admin/data-requests/${request.id}/delete-data`,
      { method: "POST", body: { confirm: typed } },
    );
    if (res.ok && res.data) {
      toast.show(t("done", { patients: res.data.patients, messages: res.data.messages }));
      setStage("idle");
      setTyped("");
      onDone();
    } else {
      setError(true);
      setStage("confirm");
    }
  }

  if (stage === "idle")
    return (
      <button type="button" className={styles.requestsDelete} onClick={() => setStage("confirm")}>
        {t("start")}
      </button>
    );

  return (
    <div className={styles.requestsConfirm} role="group" aria-labelledby="delete-title">
      <p id="delete-title" className={styles.requestsConfirmTitle}>
        {t("title")}
      </p>
      <p className={styles.requestsPanelText}>{t("text", { ref: request.reference })}</p>
      <label className={styles.requestsConfirmField}>
        <span>{t("label")}</span>
        <input
          className={styles.requestsConfirmInput}
          value={typed}
          autoComplete="off"
          aria-invalid={error || undefined}
          aria-describedby={error ? "delete-error" : undefined}
          onChange={(e) => {
            setTyped(e.target.value);
            setError(false);
          }}
        />
      </label>
      {error ? (
        <p id="delete-error" className={styles.requestsConfirmError} role="alert">
          {t("mismatch")}
        </p>
      ) : null}
      <div className={styles.requestsExports}>
        <button
          type="button"
          className={styles.requestsDelete}
          disabled={stage === "busy" || typed.trim().toUpperCase() !== request.reference}
          onClick={() => void remove()}
        >
          {t("confirm")}
        </button>
        <button type="button" className={styles.requestsExport} onClick={() => setStage("idle")}>
          {t("cancel")}
        </button>
      </div>
    </div>
  );
}
