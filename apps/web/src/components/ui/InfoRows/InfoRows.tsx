import clsx from "clsx";
import styles from "./InfoRows.module.scss";

export interface InfoRow {
  label: string;
  text: string;
}

export interface InfoRowsProps {
  rows: InfoRow[];
  className?: string;
}

/** Ruled label / text rows: by taxi, by bus, by car, access. */
export function InfoRows({ rows, className }: InfoRowsProps) {
  return (
    <dl className={clsx(styles.infoRows, className)}>
      {rows.map((r) => (
        <div key={r.label} className={styles.infoRowsRow}>
          <dt className={styles.infoRowsLabel}>{r.label}</dt>
          <dd className={styles.infoRowsText}>{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}
