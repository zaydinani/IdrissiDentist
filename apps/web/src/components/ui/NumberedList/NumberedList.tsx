import clsx from "clsx";
import styles from "./NumberedList.module.scss";

export type NumberedListVariant = "rows" | "columns" | "steps";
export type NumberedListStyle = "padded" | "roman" | "plain";

export interface NumberedListItem {
  title?: string;
  text: string;
}

export interface NumberedListProps {
  items: NumberedListItem[];
  /** rows: ruled rows (team). columns: side by side (care promise). steps: compact first-aid steps. */
  variant?: NumberedListVariant;
  /** padded: 01 02 03 · roman: i. ii. iii. · plain: 1 2 3 */
  numbering?: NumberedListStyle;
  className?: string;
}

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];
const label = (style: NumberedListStyle, i: number) =>
  style === "roman"
    ? `${ROMAN[i] ?? i + 1}.`
    : style === "padded"
      ? String(i + 1).padStart(2, "0")
      : String(i + 1);

const variantClass: Record<NumberedListVariant, string | undefined> = {
  rows: styles.numberedListRows,
  columns: styles.numberedListColumns,
  steps: styles.numberedListSteps,
};

/** An ordered list whose numbers are part of the design (clay Fraunces numerals). */
export function NumberedList({
  items,
  variant = "rows",
  numbering = "padded",
  className,
}: NumberedListProps) {
  return (
    <ol className={clsx(styles.numberedList, variantClass[variant], className)}>
      {items.map((item, i) => (
        <li key={item.title ?? item.text} className={styles.numberedListItem} data-reveal="rise">
          <span className={styles.numberedListNumber} aria-hidden="true">
            {label(numbering, i)}
          </span>
          <div className={styles.numberedListBody}>
            {item.title ? <h3 className={styles.numberedListTitle}>{item.title}</h3> : null}
            <p className={styles.numberedListText}>{item.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
