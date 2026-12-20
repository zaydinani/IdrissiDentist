import styles from "./AuthHeading.module.scss";

export interface AuthHeadingProps {
  eyebrow?: string;
  title: string;
  word: string;
  lead?: React.ReactNode;
}

/** "Welcome back." headline with the one italic clay word. */
export function AuthHeading({ eyebrow, title, word, lead }: AuthHeadingProps) {
  return (
    <header className={styles.authHeading}>
      {eyebrow ? <p className={styles.authHeadingEyebrow}>{eyebrow}</p> : null}
      <h1 className={styles.authHeadingTitle}>
        {title} <em className={styles.authHeadingWord}>{word}</em>
      </h1>
      {lead ? <p className={styles.authHeadingLead}>{lead}</p> : null}
    </header>
  );
}
