import clsx from "clsx";
import { Check } from "lucide-react";
import { Icon } from "../Icon/Icon";
import styles from "./CheckList.module.scss";

export type CheckListVariant = "ticks" | "rows";

export interface CheckListProps {
  items: string[];
  /** ticks: tick before each line. rows: ruled rows with the tick at the end. */
  variant?: CheckListVariant;
  className?: string;
}

const variantClass: Record<CheckListVariant, string | undefined> = {
  ticks: styles.checkListTicks,
  rows: styles.checkListRows,
};

/** Short reassurance lists: what you bring, what you leave with, what booking means. */
export function CheckList({ items, variant = "ticks", className }: CheckListProps) {
  return (
    <ul className={clsx(styles.checkList, variantClass[variant], className)}>
      {items.map((item) => (
        <li key={item} className={styles.checkListItem}>
          <span className={styles.checkListIcon} aria-hidden="true">
            <Icon icon={Check} size="sm" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
