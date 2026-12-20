import clsx from "clsx";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./EmptyState.module.scss";

export interface EmptyStateProps {
  title: string;
  text?: React.ReactNode;
  action?: React.ReactNode;
  /** Smaller version inside a card. */
  compact?: boolean;
  /** When the state is the whole screen, its title is the page heading. */
  headingLevel?: 1 | 2 | 3;
  className?: string;
}

/** Calm empty, error and "nothing to do" states, with the smile line drawing in. */
export function EmptyState({
  title,
  text,
  action,
  compact = false,
  headingLevel,
  className,
}: EmptyStateProps) {
  const Title = headingLevel ? (`h${headingLevel}` as const) : "p";
  return (
    <div className={clsx(styles.emptyState, compact && styles.emptyStateIsCompact, className)}>
      <SmileLine variant="divider" draw className={styles.emptyStateSmile} />
      <Title className={styles.emptyStateTitle}>{title}</Title>
      {text ? <p className={styles.emptyStateText}>{text}</p> : null}
      {action ? <div className={styles.emptyStateAction}>{action}</div> : null}
    </div>
  );
}
