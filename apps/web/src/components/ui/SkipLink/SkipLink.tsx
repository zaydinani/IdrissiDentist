import styles from "./SkipLink.module.scss";

export interface SkipLinkProps {
  href: `#${string}`;
  children: React.ReactNode;
}

/** First focusable element on every page; jumps keyboard users past the header. */
export function SkipLink({ href, children }: SkipLinkProps) {
  return (
    <a className={styles.skipLink} href={href}>
      {children}
    </a>
  );
}
