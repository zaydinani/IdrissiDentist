import clsx from "clsx";
import styles from "./ScreenHeader.module.scss";

export interface ScreenHeaderProps {
  eyebrow?: React.ReactNode;
  /** Plain part of the headline. */
  title: string;
  /** The one italic clay word (or a dot for "Agenda."). */
  word?: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/** Eyebrow + big Fraunces headline with its italic clay word, and actions on the side. */
export function ScreenHeader({
  eyebrow,
  title,
  word,
  aside,
  children,
  className,
}: ScreenHeaderProps) {
  return (
    <header className={clsx(styles.screenHeader, className)}>
      <div className={styles.screenHeaderText}>
        {eyebrow ? <p className={styles.screenHeaderEyebrow}>{eyebrow}</p> : null}
        <h1 className={styles.screenHeaderTitle}>
          {title}
          {word ? <em className={styles.screenHeaderWord}>{word}</em> : null}
        </h1>
        {children}
      </div>
      {aside ? <div className={styles.screenHeaderAside}>{aside}</div> : null}
    </header>
  );
}
