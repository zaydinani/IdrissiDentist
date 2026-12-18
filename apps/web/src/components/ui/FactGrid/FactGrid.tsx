import clsx from "clsx";
import styles from "./FactGrid.module.scss";

export type FactGridTone = "surface" | "page" | "split";

export interface FactGridItem {
  /** Big clay figure ("24 h", "01"). */
  value?: string;
  /** Title in italics (privacy) or bold (first visit). */
  title?: string;
  text: string;
}

export interface FactGridProps {
  items: FactGridItem[];
  columns?: 2 | 3;
  /** surface: white cards · page: cream cards · split: first half white, second half sage. */
  tone?: FactGridTone;
  /** Italic display titles (privacy cards). */
  italicTitles?: boolean;
  className?: string;
}

/** Small cards in a grid: booking terms, things to bring, privacy facts. */
export function FactGrid({
  items,
  columns = 2,
  tone = "surface",
  italicTitles = false,
  className,
}: FactGridProps) {
  const half = Math.ceil(items.length / 2);
  return (
    <ul className={clsx(styles.factGrid, columns === 3 && styles.factGridThree, className)}>
      {items.map((item, i) => {
        const soft = tone === "split" && i >= half;
        return (
          <li
            key={item.title ?? item.value ?? item.text}
            className={clsx(
              styles.factGridCard,
              tone === "page" && styles.factGridCardPage,
              soft && styles.factGridCardSoft,
            )}
            data-reveal="rise"
          >
            {item.value ? (
              <span className={styles.factGridValue} dir="auto">
                {item.value}
              </span>
            ) : null}
            {item.title ? (
              <h3 className={italicTitles ? styles.factGridTitleItalic : styles.factGridTitle}>
                {item.title}
              </h3>
            ) : null}
            <p className={styles.factGridText}>{item.text}</p>
          </li>
        );
      })}
    </ul>
  );
}
