"use client";

import { useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { DATA_REQUEST_STEPS } from "@template-dental/shared/schemas/admin";
import { formatPhone } from "@/lib/utils/phone";
import { api, useAdminData } from "@/lib/admin/client";
import { clinicDay, dayLabel, toE164 } from "@/lib/admin/format";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { useToast } from "@/components/ui/Toast/Toast";
import { useShell } from "../AdminShell/shell-context";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import { DeleteDataBox } from "./DeleteDataBox";
import styles from "./DataRequestsBoard.module.scss";

type Step = (typeof DATA_REQUEST_STEPS)[number];
export interface DataRequest {
  id: string;
  reference: string;
  kind: "access" | "correction" | "deletion" | "objection";
  fullName: string;
  phone: string;
  email: string | null;
  details: string | null;
  status: "new" | "in_progress" | "done";
  steps: Partial<Record<Step, boolean>>;
  receivedAt: string;
  dueAt: string;
  closedAt: string | null;
}

const DAY = 86_400_000;
const chip = {
  new: styles.requestsChipIsNew,
  in_progress: styles.requestsChipIsActive,
  done: styles.requestsChipIsDone,
};

/** Privacy requests from the public site: a 4-step checklist drives the status. */
export function DataRequestsBoard() {
  const t = useTranslations("admin.dataRequests");
  const tA = useTranslations("admin.actions");
  const tC = useTranslations("admin.common");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const { version, changed } = useShell();
  const list = useAdminData<{ now: string; requests: DataRequest[] }>(
    `/admin/data-requests?v=${version}`,
  );
  const [openId, setOpenId] = useState<string | null>(null);
  const requests = list.data?.requests ?? [];
  const open =
    requests.find((r) => r.id === openId) ??
    requests.find((r) => r.status !== "done") ??
    requests[0] ??
    null;
  const now = list.data ? Date.parse(list.data.now) : 0;

  function due(r: DataRequest) {
    if (r.closedAt)
      return {
        text: t("doneOn", { date: dayLabel(clinicDay(r.closedAt), locale, "date") }),
        share: 1,
        late: false,
      };
    const total = Date.parse(r.dueAt) - Date.parse(r.receivedAt);
    const left = Math.ceil((Date.parse(r.dueAt) - now) / DAY);
    const share = Math.min(1, Math.max(0.04, (now - Date.parse(r.receivedAt)) / total));
    const when = dayLabel(clinicDay(r.dueAt), locale, "date");
    return {
      text: left < 0 ? t("late", { date: when }) : t("daysLeft", { date: when, count: left }),
      share,
      late: left <= 5,
    };
  }

  function patch(id: string, change: Partial<DataRequest>) {
    if (list.data)
      list.setData({
        ...list.data,
        requests: list.data.requests.map((x) => (x.id === id ? { ...x, ...change } : x)),
      });
  }

  async function toggle(r: DataRequest, step: Step, done: boolean) {
    patch(r.id, { steps: { ...r.steps, [step]: done } });
    const res = await api<{
      status: DataRequest["status"];
      steps: DataRequest["steps"];
      closedAt: string | null;
    }>(`/admin/data-requests/${r.id}/step`, { method: "POST", body: { step, done } });
    if (!res.ok || !res.data) {
      toast.show(tA("failed"), "error");
      list.reload();
      return;
    }
    patch(r.id, res.data);
    if (res.data.status !== r.status) {
      toast.show(t(`statusChanged.${res.data.status}`));
      changed();
    }
  }

  return (
    <div className={styles.requests}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={<p className={styles.requestsLead}>{t("lead")}</p>}
      />
      {!list.data && list.loading ? (
        <div className={styles.requestsCard} aria-busy="true">
          <Skeleton shape="block" count={4} />
        </div>
      ) : !list.data ? (
        <EmptyState title={tC("errorTitle")} text={tC("errorBody")} />
      ) : requests.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      ) : (
        <div className={styles.requestsLayout}>
          <div className={styles.requestsCard}>
            <table className={styles.requestsTable}>
              <thead>
                <tr>
                  <th className={styles.requestsTh} scope="col">
                    {t("col.ref")}
                  </th>
                  <th className={styles.requestsTh} scope="col">
                    {t("col.from")}
                  </th>
                  <th className={styles.requestsTh} scope="col">
                    {t("col.kind")}
                  </th>
                  <th className={styles.requestsTh} scope="col">
                    {t("col.due")}
                  </th>
                  <th className={styles.requestsTh} scope="col">
                    {t("col.status")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => {
                  const d = due(r);
                  return (
                    <tr key={r.id}>
                      <td
                        className={clsx(
                          styles.requestsTd,
                          styles.requestsRef,
                          r.id === open?.id && styles.requestsRefIsOpen,
                        )}
                      >
                        {r.reference}
                      </td>
                      <td className={styles.requestsTd}>
                        <button
                          type="button"
                          className={styles.requestsName}
                          onClick={() => setOpenId(r.id)}
                        >
                          {r.fullName}
                        </button>
                        <span className={styles.requestsMuted}>
                          <bdi dir="ltr">{formatPhone(toE164(r.phone))}</bdi>
                        </span>
                      </td>
                      <td className={styles.requestsTd}>{t(`kind.${r.kind}`)}</td>
                      <td className={styles.requestsTd}>
                        <span className={styles.requestsDue}>{d.text}</span>
                        <span className={styles.requestsBar} aria-hidden="true">
                          <span
                            className={clsx(
                              styles.requestsBarFill,
                              r.closedAt
                                ? styles.requestsBarIsDone
                                : d.late && styles.requestsBarIsLate,
                            )}
                            style={{ transform: `scaleX(${d.share})` }}
                          />
                        </span>
                      </td>
                      <td className={styles.requestsTd}>
                        <span className={clsx(styles.requestsChip, chip[r.status])}>
                          {t(`status.${r.status}`)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {open ? (
            <aside
              className={styles.requestsPanel}
              data-scheme="ink"
              aria-labelledby="request-name"
            >
              <p className={styles.requestsEyebrow}>
                {open.reference} · {t(`kind.${open.kind}`)}
              </p>
              <h2 id="request-name" className={styles.requestsPanelName}>
                {open.fullName}
              </h2>
              <p className={styles.requestsPanelText}>
                {t("askedOn", { date: dayLabel(clinicDay(open.receivedAt), locale, "date") })}
                {open.details ? <q dir="auto"> {open.details}</q> : null}
              </p>
              {open.email ? <p className={styles.requestsPanelText}>{open.email}</p> : null}
              <ul className={styles.requestsSteps} aria-label={t("stepsLabel")}>
                {DATA_REQUEST_STEPS.map((s) => (
                  <li key={s}>
                    <label className={styles.requestsStep}>
                      <input
                        type="checkbox"
                        className={styles.requestsCheck}
                        checked={Boolean(open.steps[s])}
                        onChange={(e) => void toggle(open, s, e.target.checked)}
                      />
                      <span>{t(`step.${s}`)}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className={styles.requestsExports}>
                <a
                  className={styles.requestsExport}
                  href={`/api/admin/data-requests/${open.id}/export.json`}
                  download
                >
                  {t("exportJson")}
                </a>
                <a
                  className={styles.requestsExport}
                  href={`/api/admin/data-requests/${open.id}/export.html`}
                  target="_blank"
                  rel="noopener"
                >
                  {t("exportHtml")}
                </a>
              </div>
              {open.kind === "deletion" ? (
                <DeleteDataBox request={open} onDone={() => changed()} />
              ) : null}
              <p className={styles.requestsNote}>{t("deleteNote")}</p>
            </aside>
          ) : null}
        </div>
      )}
    </div>
  );
}
