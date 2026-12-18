import clsx from "clsx";
import styles from "./DurationTable.module.scss";

export interface DurationRow {
  label: string;
  /** Length of one visit ("30 min"). */
  visit: string;
  /** How many visits ("1", "2–3"). */
  visits: string;
}

export interface DurationTableProps {
  caption: string;
  /** Column headings: treatment, visit length, number of visits. */
  columns: readonly [string, string, string];
  rows: DurationRow[];
  className?: string;
}

/** "How long things take": time and visits only. Never prices (ethics rules). */
export function DurationTable({ caption, columns, rows, className }: DurationTableProps) {
  return (
    <table className={clsx(styles.durationTable, className)}>
      <caption className={styles.durationTableCaption}>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c, i) => (
            <th
              key={c}
              scope="col"
              className={i === 0 ? styles.durationTableHead : styles.durationTableHeadNum}
            >
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className={styles.durationTableRow}>
            <th scope="row" className={styles.durationTableLabel}>
              {r.label}
            </th>
            <td className={styles.durationTableNum} dir="auto">
              {r.visit}
            </td>
            <td className={styles.durationTableNum} dir="auto">
              {r.visits}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
