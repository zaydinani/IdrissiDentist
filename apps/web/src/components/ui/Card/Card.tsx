import clsx from "clsx";
import styles from "./Card.module.scss";

export type CardTone = "surface" | "soft" | "clay" | "sage" | "sand" | "ink";
export type CardPadding = "sm" | "md" | "lg";

export interface CardProps {
  tone?: CardTone;
  padding?: CardPadding;
  as?: "div" | "article" | "section" | "li" | "aside";
  className?: string;
  children: React.ReactNode;
}

const toneClass: Record<CardTone, string | undefined> = {
  surface: styles.cardSurface,
  soft: styles.cardSoft,
  clay: styles.cardScheme,
  sage: styles.cardScheme,
  sand: styles.cardScheme,
  ink: styles.cardScheme,
};

/** Tones that switch the colour scheme, so text and buttons inside adapt by themselves. */
const schemeOf: Partial<Record<CardTone, string>> = {
  clay: "clay",
  sage: "sage",
  sand: "sand",
  ink: "ink",
};

const paddingClass: Record<CardPadding, string | undefined> = {
  sm: styles.cardPaddingSm,
  md: styles.cardPaddingMd,
  lg: styles.cardPaddingLg,
};

export function Card({
  tone = "surface",
  padding = "md",
  as: Tag = "div",
  className,
  children,
}: CardProps) {
  return (
    <Tag
      className={clsx(styles.card, toneClass[tone], paddingClass[padding], className)}
      data-scheme={schemeOf[tone]}
    >
      {children}
    </Tag>
  );
}
