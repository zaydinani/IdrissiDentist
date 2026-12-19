import clsx from "clsx";
import styles from "./Notice.module.scss";

export type NoticeTone = "info" | "warning" | "danger" | "calm";

export interface NoticeProps {
  tone?: NoticeTone;
  /** "alert" for errors that appear after an action; plain notes stay silent. */
  role?: "alert" | "status" | "note";
  className?: string;
  children: React.ReactNode;
}

const toneClass: Record<NoticeTone, string | undefined> = {
  info: styles.noticeInfo,
  warning: styles.noticeWarning,
  danger: styles.noticeDanger,
  calm: styles.noticeCalm,
};

/** Soft panel for help, warnings and errors in the dashboard. */
export function Notice({ tone = "info", role, className, children }: NoticeProps) {
  return (
    <div className={clsx(styles.notice, toneClass[tone], className)} role={role}>
      {children}
    </div>
  );
}
