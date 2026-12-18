import clsx from "clsx";
import { Link } from "@/lib/i18n/navigation";
import styles from "./TextLink.module.scss";

export interface TextLinkProps {
  href: string;
  children: React.ReactNode;
  tone?: "accent" | "inherit";
  className?: string;
}

const toneClass = { accent: styles.textLinkAccent, inherit: undefined } as const;

/** Inline link with the smile-line underline drawn in on hover. */
export function TextLink({ href, children, tone = "accent", className }: TextLinkProps) {
  const classes = clsx(styles.textLink, toneClass[tone], className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={classes}>
      {children}
    </a>
  );
}
