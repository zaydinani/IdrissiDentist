import clsx from "clsx";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./EmptyState.module.scss";

export interface EmptyStateProps {
  title: string;
  text?: React.ReactNode;
  action?: React.ReactNode;
  /** Smaller version inside a card. */
  compact?: boolean;
  className?: string;
}

/** Calm empty, error and "nothing to do" states, with the smile line drawing in. */
export function EmptyState({ title, text, action, compact = false, className }: EmptyStateProps) {
  return (
    <div className={clsx(styles.emptyState, compact && styles.emptyStateIsCompact, className)}>
      <SmileLine variant="divider" draw className={styles.emptyStateSmile} />
      <p className={styles.emptyStateTitle}>{title}</p>
      {text ? <p className={styles.emptyStateText}>{text}</p> : null}
      {action ? <div className={styles.emptyStateAction}>{action}</div> : null}
    </div>
  );
}
