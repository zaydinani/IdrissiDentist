import clsx from "clsx";
import type { Locale } from "@/brand.config";
import type { Headline } from "@/lib/data/content-schema";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/layout/Breadcrumbs/Breadcrumbs";
import { Container } from "@/components/layout/Container/Container";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading, type HeadingSize } from "@/components/ui/Heading/Heading";
import styles from "./PageHero.module.scss";

export interface PageHeroProps {
  locale: Locale;
  /** Trail above the headline; the last item is the current page. */
  breadcrumbs?: BreadcrumbItem[];
  eyebrow?: string;
  headline: Headline;
  size?: HeadingSize;
  /** Smile line under the accent word (one per page, the H1 only). */
  smile?: boolean;
  /** Under the headline: intro, chips, buttons. */
  children?: React.ReactNode;
  /** End column: side text, a search field, a badge or a photo. */
  aside?: React.ReactNode;
  /** Vertical alignment of the aside against the headline. */
  asideAlign?: "end" | "center" | "start";
  className?: string;
}

const alignClass = {
  end: styles.pageHeroAsideEnd,
  center: styles.pageHeroAsideCenter,
  start: styles.pageHeroAsideStart,
} as const;

/** Inner-page opening: breadcrumb, one big H1 with the clay word, optional side column. */
export function PageHero({
  locale,
  breadcrumbs,
  eyebrow,
  headline,
  size = "displayXl",
  smile = false,
  children,
  aside,
  asideAlign = "end",
  className,
}: PageHeroProps) {
  return (
    // Entrances here start on first paint, without waiting for scripts (LCP).
    <header className={clsx(styles.pageHero, className)} data-reveal-now="">
      <Container className={styles.pageHeroInner}>
        {breadcrumbs ? <Breadcrumbs locale={locale} items={breadcrumbs} /> : null}
        <div className={clsx(styles.pageHeroGrid, aside ? styles.pageHeroGridSplit : undefined)}>
          <div className={styles.pageHeroMain} data-reveal="rise">
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            <Heading level={1} size={size} headline={headline} smile={smile} />
            {children ? <div className={styles.pageHeroBody}>{children}</div> : null}
          </div>
          {aside ? (
            <div
              className={clsx(styles.pageHeroAside, alignClass[asideAlign])}
              data-reveal="settle"
            >
              {aside}
            </div>
          ) : null}
        </div>
      </Container>
    </header>
  );
}
