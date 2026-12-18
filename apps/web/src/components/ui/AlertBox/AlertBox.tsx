import clsx from "clsx";
import styles from "./AlertBox.module.scss";

export interface AlertBoxProps {
  /** Bold opening words ("Go to a hospital emergency department or call 141 (SAMU)"). */
  lead: string;
  children: React.ReactNode;
  className?: string;
}

/** A dark box with a clay "!" for the one thing people must not miss (red flags). */
export function AlertBox({ lead, children, className }: AlertBoxProps) {
  return (
    <div className={clsx(styles.alertBox, className)} data-scheme="ink" role="note">
      <span className={styles.alertBoxMark} data-scheme="clay" aria-hidden="true">
        !
      </span>
      <p className={styles.alertBoxText}>
        <strong className={styles.alertBoxLead}>{lead}</strong> {children}
      </p>
    </div>
  );
}
