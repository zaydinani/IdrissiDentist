import clsx from "clsx";
import styles from "./Timeline.module.scss";

export interface TimelineItem {
  time: string;
  title: string;
  text: string;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

/** Minute-by-minute: times on the start side, a sage rail, the last stop in clay. */
export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={clsx(styles.timeline, className)}>
      {items.map((item, i) => (
        <li
          key={item.time}
          className={i === items.length - 1 ? styles.timelineItemIsLast : styles.timelineItem}
          data-reveal="rise"
        >
          <span className={styles.timelineTime} dir="auto">
            {item.time}
          </span>
          <span className={styles.timelineDot} aria-hidden="true" />
          <div className={styles.timelineBody}>
            <h3 className={styles.timelineTitle}>{item.title}</h3>
            <p className={styles.timelineText}>{item.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
