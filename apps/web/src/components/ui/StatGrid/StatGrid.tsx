import clsx from "clsx";
import styles from "./StatGrid.module.scss";

export interface StatGridItem {
  value: string;
  unit?: string;
  /** Bold line under the number (clinic page); omit for number + caption only. */
  title?: string;
  caption: string;
  /** Number in clay (one per grid). */
  accent?: boolean;
}

export interface StatGridProps {
  items: StatGridItem[];
  className?: string;
}

/** A row of big numbers under a dark rule, split by hairlines (home about, clinic inside). */
export function StatGrid({ items, className }: StatGridProps) {
  return (
    <dl className={clsx(styles.statGrid, className)}>
      {items.map((item) => (
        <div
          key={`${item.value}-${item.caption}`}
          className={styles.statGridItem}
          data-reveal="rise"
        >
          <dt className={styles.statGridLabel}>
            <span className={item.accent ? styles.statGridValueAccent : styles.statGridValue}>
              {/* Plain numbers count up once when they come into view (MotionRoot). */}
              {/^\d+$/.test(item.value) ? (
                <>
                  <span data-count={item.value} aria-hidden="true">
                    {item.value}
                  </span>
                  <span className={styles.statGridHidden}>{item.value}</span>
                </>
              ) : (
                item.value
              )}
              {item.unit ? <span className={styles.statGridUnit}> {item.unit}</span> : null}
            </span>
            {item.title ? <span className={styles.statGridTitle}>{item.title}</span> : null}
          </dt>
          <dd className={styles.statGridCaption}>{item.caption}</dd>
        </div>
      ))}
    </dl>
  );
}
