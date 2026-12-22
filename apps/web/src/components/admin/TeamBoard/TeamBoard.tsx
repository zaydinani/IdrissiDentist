"use client";

import { Fragment, useState } from "react";
import clsx from "clsx";
import { Check, Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand.config";
import { api, useAdminData } from "@/lib/admin/client";
import { clinicDay, dayLabel } from "@/lib/admin/format";
import { Icon } from "@/components/ui/Icon/Icon";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { useToast } from "@/components/ui/Toast/Toast";
import { EmptyState } from "../EmptyState/EmptyState";
import { ScreenHeader } from "../ScreenHeader/ScreenHeader";
import { StaffAvatar } from "../StaffAvatar/StaffAvatar";
import { InviteDialog } from "./InviteDialog";
import styles from "./TeamBoard.module.scss";
import people from "./TeamPeople.module.scss";

interface Member {
  id: string;
  name: string;
  email: string;
  role: "owner" | "practitioner" | "reception";
  title?: string | null;
  initial: string;
  active: boolean;
  totpEnabled: boolean;
  invitePending: boolean;
  inviteExpired: boolean;
  invitedAt: string | null;
  lastSeenAt: string | null;
  online: boolean;
  deactivatedAt: string | null;
}
type Action = "reset-2fa" | "deactivate" | "reactivate";

/** Owner-only list of everyone who can sign in, plus the role table. */
const ABILITIES = [
  ["today", "yes", "own", "yes"],
  ["book", "yes", "own", "yes"],
  ["messages", "yes", "no", "yes"],
  ["dataRequests", "yes", "no", "no"],
  ["clinic", "yes", "no", "no"],
  ["team", "yes", "no", "no"],
  ["activity", "yes", "no", "no"],
] as const;

export function TeamBoard() {
  const t = useTranslations("admin.team");
  const tA = useTranslations("admin.actions");
  const tC = useTranslations("admin.common");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const list = useAdminData<{ me: string; users: Member[] }>("/admin/team");
  const [inviting, setInviting] = useState(false);
  const [asking, setAsking] = useState<{ id: string; action: Action } | null>(null);

  async function run(m: Member, action: Action) {
    setAsking(null);
    const res = await api(`/admin/team/${m.id}/${action}`, { method: "POST" });
    if (res.ok) {
      toast.show(t(`done.${action}`, { name: m.name }));
      list.reload();
    } else toast.show(tA("failed"), "error");
  }

  function seen(m: Member) {
    if (!m.active)
      return m.deactivatedAt
        ? t("leftOn", { date: dayLabel(clinicDay(m.deactivatedAt), locale, "date") })
        : t("inactive");
    if (m.invitePending || m.inviteExpired)
      return t(m.inviteExpired ? "inviteExpired" : "invitedOn", {
        date: m.invitedAt ? dayLabel(clinicDay(m.invitedAt), locale, "date") : "",
      });
    if (m.online) return t("now");
    return m.lastSeenAt ? dayLabel(clinicDay(m.lastSeenAt), locale, "short") : t("never");
  }

  function actions(m: Member, me: string) {
    if (m.role === "owner")
      return <span className={styles.teamMuted}>{m.id === me ? t("ownerProtected") : null}</span>;
    const ask = asking?.id === m.id ? asking.action : null;
    if (ask)
      return (
        <span
          className={styles.teamActions}
          role="group"
          aria-label={t(`ask.${ask}`, { name: m.name })}
        >
          <span className={styles.teamAsk}>{t(`ask.${ask}`, { name: m.name })}</span>
          <button
            type="button"
            className={clsx(styles.teamButton, styles.teamButtonIsDanger)}
            onClick={() => void run(m, ask)}
          >
            {t("yes")}
          </button>
          <button type="button" className={styles.teamButton} onClick={() => setAsking(null)}>
            {t("no")}
          </button>
        </span>
      );
    if (!m.active)
      return (
        <button
          type="button"
          className={styles.teamButton}
          onClick={() => void run(m, "reactivate")}
        >
          {t("reactivate")}
        </button>
      );
    return (
      <span className={styles.teamActions}>
        <button
          type="button"
          className={styles.teamButton}
          onClick={() => setAsking({ id: m.id, action: "reset-2fa" })}
        >
          {t("reset2fa")}
        </button>
        <button
          type="button"
          className={clsx(styles.teamButton, styles.teamButtonIsDanger)}
          onClick={() => setAsking({ id: m.id, action: "deactivate" })}
        >
          {t("deactivate")}
        </button>
      </span>
    );
  }

  return (
    <div className={styles.team}>
      <ScreenHeader
        eyebrow={t("eyebrow")}
        title={t("titleA")}
        word={t("titleB")}
        aside={
          <button
            type="button"
            className={styles.teamInviteButton}
            onClick={() => setInviting(true)}
          >
            <Icon icon={Plus} size="sm" />
            {t("inviteButton")}
          </button>
        }
      />
      <div className={styles.teamCard}>
        {!list.data && list.loading ? (
          <div className={styles.teamPad} aria-busy="true">
            <Skeleton shape="block" count={4} />
          </div>
        ) : !list.data ? (
          <EmptyState title={tC("errorTitle")} text={tC("errorBody")} />
        ) : (
          <table className={people.people}>
            <thead className={people.peopleHead}>
              <tr>
                {(["person", "role", "twoStep", "lastSeen"] as const).map((c) => (
                  <th key={c} scope="col" className={styles.teamTh}>
                    {t(`col.${c}`)}
                  </th>
                ))}
                <th scope="col" className={styles.teamTh}>
                  <span className={styles.teamHidden}>{t("col.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.data.users.map((m) => (
                <tr key={m.id} className={clsx(people.peopleRow, !m.active && styles.teamRowIsOff)}>
                  <td className={clsx(people.peopleCell, people.peopleWide)}>
                    <span className={styles.teamPerson}>
                      <StaffAvatar id={m.id} name={m.name} />
                      <span>
                        <strong className={styles.teamName}>
                          {m.name}
                          {m.id === list.data!.me ? (
                            <span className={styles.teamYou}> {t("you")}</span>
                          ) : null}
                        </strong>
                        <span className={styles.teamMuted} title={m.email}>
                          {m.email}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className={people.peopleCell}>
                    <span className={people.peopleLabel}>{t("col.role")}</span>
                    {m.title || t(`role.${m.role}`)}
                  </td>
                  <td className={people.peopleCell}>
                    <span className={people.peopleLabel}>{t("col.twoStep")}</span>
                    <span className={clsx(styles.teamChip, !m.totpEnabled && styles.teamChipIsOff)}>
                      {m.totpEnabled ? t("on") : t("notSetUp")}
                    </span>
                  </td>
                  <td className={clsx(people.peopleCell, styles.teamSeen)}>
                    <span className={people.peopleLabel}>{t("col.lastSeen")}</span>
                    {seen(m)}
                  </td>
                  <td className={clsx(people.peopleCell, styles.teamEnd, people.peopleWide)}>
                    {actions(m, list.data!.me)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className={styles.teamLower}>
        {/* Scrolls sideways on phones, so it takes keyboard focus and has a name. */}
        <div className={styles.teamCard} role="region" aria-label={t("rolesTitle")} tabIndex={0}>
          <table className={clsx(styles.teamTable, styles.teamRoles)}>
            <thead>
              <tr>
                <th scope="col" className={styles.teamTh}>
                  {t("rolesTitle")}
                </th>
                {(["owner", "practitioner", "reception"] as const).map((r) => (
                  <th key={r} scope="col" className={clsx(styles.teamTh, styles.teamCenter)}>
                    {t(`role.${r}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ABILITIES.map(([key, ...cells]) => (
                <tr key={key}>
                  <th scope="row" className={styles.teamTd}>
                    {t(`ability.${key}`)}
                  </th>
                  {cells.map((c, i) => (
                    <Fragment key={i}>
                      <td className={clsx(styles.teamTd, styles.teamCenter)}>
                        {c === "yes" ? (
                          <Icon icon={Check} size="sm" label={t("can")} />
                        ) : c === "own" ? (
                          t("ownVisits")
                        ) : (
                          <Icon
                            icon={Minus}
                            size="sm"
                            label={t("cannot")}
                            className={styles.teamDash}
                          />
                        )}
                      </td>
                    </Fragment>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside className={styles.teamNote}>
          <h2 className={styles.teamNoteTitle}>{t("noteTitle")}</h2>
          <p>{t("noteA")}</p>
          <p>{t("noteB")}</p>
        </aside>
      </div>
      {inviting ? (
        <InviteDialog onClose={() => setInviting(false)} onDone={() => list.reload()} />
      ) : null}
    </div>
  );
}
