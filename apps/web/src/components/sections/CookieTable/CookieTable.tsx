"use client";

import { useSyncExternalStore } from "react";
import {
  onConsentChange,
  openCookieSettings,
  parseConsent,
  writeConsent,
} from "@/lib/security/consent";
import { Button } from "@/components/ui/Button/Button";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import styles from "./CookieTable.module.scss";

export interface CookieRow {
  id: "essential" | "preferences" | "statistics";
  type: string;
  purpose: string;
  duration: string;
}

export interface CookieTableProps {
  title: string;
  change: string;
  columns: readonly [string, string, string, string];
  rows: CookieRow[];
  note: string;
  alwaysOn: string;
}

// The cookie string is a stable snapshot; it changes only when consent is written.
const snapshot = () => document.cookie;
const serverSnapshot = () => "";

/**
 * The cookie table with live switches. Statistics reads and writes the same consent
 * cookie as the banner; "Change cookie settings" opens the banner's own settings.
 */
export function CookieTable({ title, change, columns, rows, note, alwaysOn }: CookieTableProps) {
  // Re-render when the banner saves a choice; the server renders "off".
  const cookies = useSyncExternalStore(onConsentChange, snapshot, serverSnapshot);
  const statistics = parseConsent(cookies)?.analytics ?? false;

  return (
    <section className={styles.cookieTable} aria-labelledby="cookies-title">
      <div className={styles.cookieTableHead}>
        <h2 id="cookies-title" className={styles.cookieTableTitle}>
          {title}
        </h2>
        <Button variant="secondary" onClick={openCookieSettings}>
          {change}
        </Button>
      </div>
      <div className={styles.cookieTableScroll}>
        <table className={styles.cookieTableTable}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className={styles.cookieTableTh}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const locked = r.id !== "statistics";
              return (
                <tr key={r.id} className={styles.cookieTableRow}>
                  <th scope="row" className={styles.cookieTableType}>
                    {r.type}
                  </th>
                  <td className={styles.cookieTableCell}>{r.purpose}</td>
                  <td className={styles.cookieTableMuted}>{r.duration}</td>
                  <td className={styles.cookieTableStatus}>
                    <div className={styles.cookieTableSwitch}>
                      <Toggle
                        id={`cookie-${r.id}`}
                        label={r.type}
                        hint={locked ? alwaysOn : undefined}
                        hideLabel
                        checked={locked || statistics}
                        disabled={locked}
                        readOnly={locked}
                        onChange={
                          locked
                            ? undefined
                            : (e) => writeConsent({ analytics: e.currentTarget.checked })
                        }
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={styles.cookieTableNote}>{note}</p>
    </section>
  );
}
