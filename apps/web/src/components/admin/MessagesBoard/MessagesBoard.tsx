"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { formatPhone, telHref, whatsappHref } from "@/lib/utils/phone";
import { addDays, toClinicDate } from "@/lib/utils/dates";
import { api, useAdminData } from "@/lib/admin/client";
import { clinicDay, clinicTime, dayLabel, toE164 } from "@/lib/admin/format";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { useToast } from "@/components/ui/Toast/Toast";
import { useShell } from "../AdminShell/shell-context";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import styles from "./MessagesBoard.module.scss";

type Tab = "todo" | "done" | "all";
interface Message {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  topic: "question" | "appointment" | "insurance" | "children" | "other";
  body: string;
  locale: Locale;
  status: "new" | "read" | "done";
  createdAt: string;
  doneAt: string | null;
}

/** Contact-form messages: to do / done / all. Opening one marks it read. */
export function MessagesBoard({ initialTab }: { initialTab: Tab }) {
  const t = useTranslations("admin.messages");
  const tA = useTranslations("admin.actions");
  const tC = useTranslations("admin.common");
  const tL = useTranslations("admin.today.languages");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const { version, changed, openBooking } = useShell();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useAdminData<{ messages: Message[] }>(`/admin/messages?status=${tab}&v=${version}`);
  const messages = list.data?.messages ?? [];
  const open = messages.find((m) => m.id === openId) ?? messages[0] ?? null;

  // Opening a new message marks it read, so the sidebar badge counts only unseen ones.
  useEffect(() => {
    if (!open || open.status !== "new") return;
    void api(`/admin/messages/${open.id}/status`, {
      method: "POST",
      body: { status: "read" },
    }).then((r) => r.ok && changed());
  }, [open, changed]);

  function when(iso: string) {
    const day = clinicDay(iso);
    const today = toClinicDate(new Date());
    if (day === today) return clinicTime(iso);
    if (day === addDays(today, -1)) return tC("yesterday");
    return dayLabel(day, locale, day > addDays(today, -7) ? "dow" : "short");
  }

  async function setStatus(m: Message, status: "done" | "read") {
    const res = await api(`/admin/messages/${m.id}/status`, { method: "POST", body: { status } });
    if (res.ok) {
      toast.show(status === "done" ? t("markedDone") : t("reopened"));
      setOpenId(null);
      changed();
    } else toast.show(tA("failed"), "error");
  }

  function selectTab(next: Tab) {
    setTab(next);
    setOpenId(null);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${next === "todo" ? "" : `?tab=${next}`}`,
    );
  }

  const phone = open ? toE164(open.phone) : "";
  const first = open?.fullName.split(" ")[0] ?? "";

  return (
    <div className={styles.messages}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={
          <div className={styles.messagesTabs} role="group" aria-label={t("tabsLabel")}>
            {(["todo", "done", "all"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={tab === k}
                className={clsx(styles.messagesTab, tab === k && styles.messagesTabIsOn)}
                onClick={() => selectTab(k)}
              >
                {t(`tab.${k}`)}
              </button>
            ))}
          </div>
        }
      />
      <div className={styles.messagesPanel}>
        {!list.data && list.loading ? (
          <div className={styles.messagesPad} aria-busy="true">
            <Skeleton shape="block" count={4} />
          </div>
        ) : !list.data ? (
          <EmptyState title={tC("errorTitle")} text={tC("errorBody")} />
        ) : messages.length === 0 ? (
          <EmptyState title={t(`empty.${tab}`)} text={t("emptyText")} />
        ) : (
          <>
            <ul className={styles.messagesList} aria-label={t("listLabel")}>
              {messages.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    className={clsx(
                      styles.messagesItem,
                      m.id === open?.id && styles.messagesItemIsOpen,
                    )}
                    aria-current={m.id === open?.id || undefined}
                    onClick={() => setOpenId(m.id)}
                  >
                    <span className={styles.messagesItemTop}>
                      <span
                        className={clsx(
                          styles.messagesItemName,
                          m.status === "new" && styles.messagesItemIsNew,
                        )}
                      >
                        {m.status === "new" ? (
                          <span className={styles.messagesDot} aria-label={t("new")} />
                        ) : null}
                        {m.fullName}
                      </span>
                      <span className={styles.messagesMuted}>{when(m.createdAt)}</span>
                    </span>
                    <span className={styles.messagesPreview} dir="auto">
                      {m.body}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {open ? (
              <article className={styles.messagesOpen} aria-labelledby="message-name">
                <header className={styles.messagesOpenHead}>
                  <div>
                    <h2 id="message-name" className={styles.messagesOpenName}>
                      {open.fullName}
                    </h2>
                    <p className={styles.messagesMuted}>
                      <bdi dir="ltr">{formatPhone(phone)}</bdi>
                      {open.email ? ` · ${open.email}` : null}
                    </p>
                  </div>
                  <span
                    className={clsx(
                      styles.messagesBadge,
                      open.status === "done" && styles.messagesBadgeIsDone,
                    )}
                  >
                    {t(`status.${open.status}`)}
                  </span>
                </header>
                <p className={styles.messagesMuted}>
                  {dayLabel(clinicDay(open.createdAt), locale, "short")},{" "}
                  {clinicTime(open.createdAt)} · {tL(open.locale)} · {t(`topic.${open.topic}`)}
                </p>
                <p className={styles.messagesBody} dir="auto">
                  {open.body}
                </p>
                <div className={styles.messagesActions}>
                  <a
                    className={clsx(styles.messagesAction, styles.messagesActionIsSage)}
                    href={whatsappHref(phone, t("whatsappText", { name: first }))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("replyWhatsapp")}
                  </a>
                  <a className={styles.messagesAction} href={telHref(phone)}>
                    {tA("call")}
                  </a>
                  {open.email ? (
                    <a
                      className={styles.messagesAction}
                      href={`mailto:${open.email}?subject=${encodeURIComponent(t("emailSubject"))}`}
                    >
                      {t("email")}
                    </a>
                  ) : null}
                  <button
                    type="button"
                    className={clsx(styles.messagesAction, styles.messagesActionIsClay)}
                    onClick={() =>
                      openBooking({
                        fullName: open.fullName,
                        phone: open.phone,
                        email: open.email ?? undefined,
                        messageId: open.id,
                      })
                    }
                  >
                    {t("bookForThem")}
                  </button>
                </div>
                <footer className={styles.messagesFoot}>
                  <p className={styles.messagesMuted}>{t("retention")}</p>
                  {open.status === "done" ? (
                    <button
                      type="button"
                      className={styles.messagesDone}
                      onClick={() => void setStatus(open, "read")}
                    >
                      {t("reopen")}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.messagesDone}
                      onClick={() => void setStatus(open, "done")}
                    >
                      {t("markDone")}
                    </button>
                  )}
                </footer>
              </article>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
