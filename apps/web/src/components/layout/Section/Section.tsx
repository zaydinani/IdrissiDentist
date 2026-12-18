import clsx from "clsx";
import { Container } from "../Container/Container";
import styles from "./Section.module.scss";

export type SectionTone = "page" | "surface" | "soft" | "ink";
export type SectionSpacing = "none" | "sm" | "md" | "lg";

export interface SectionProps {
  tone?: SectionTone;
  spacing?: SectionSpacing;
  /** Accessible name when the section has no visible heading id to point at. */
  labelledBy?: string;
  /** Skip the inner Container (full-bleed content). */
  bleed?: boolean;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

const toneClass: Record<SectionTone, string | undefined> = {
  page: styles.sectionPage,
  surface: styles.sectionSurface,
  soft: styles.sectionSoft,
  ink: styles.sectionInk,
};

const spacingClass: Record<SectionSpacing, string | undefined> = {
  none: undefined,
  sm: styles.sectionSpacingSm,
  md: styles.sectionSpacingMd,
  lg: styles.sectionSpacingLg,
};

/**
 * A page band. tone="ink" switches the colour scheme, so everything inside (text,
 * buttons, cards) takes the dark editorial colours without its own variants.
 */
export function Section({
  tone = "page",
  spacing = "md",
  labelledBy,
  bleed = false,
  className,
  innerClassName,
  children,
}: SectionProps) {
  return (
    <section
      className={clsx(styles.section, toneClass[tone], spacingClass[spacing], className)}
      data-scheme={tone === "ink" ? "ink" : undefined}
      aria-labelledby={labelledBy}
    >
      {bleed ? children : <Container className={innerClassName}>{children}</Container>}
    </section>
  );
}
