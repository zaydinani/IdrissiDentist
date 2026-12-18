import clsx from "clsx";
import styles from "./TemplateNotice.module.scss";

export interface TemplateNoticeProps {
  /** Bold lead, e.g. "Template text." */
  label: string;
  children: React.ReactNode;
  className?: string;
}

/** Visible warning on legal pages: the buyer must complete and review the text before launch. */
export function TemplateNotice({ label, children, className }: TemplateNoticeProps) {
  return (
    <aside className={clsx(styles.templateNotice, className)} role="note">
      <span className={styles.templateNoticeIcon} aria-hidden="true">
        !
      </span>
      <p className={styles.templateNoticeText}>
        <strong className={styles.templateNoticeLabel}>{label}</strong> {children}
      </p>
    </aside>
  );
}
