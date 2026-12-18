import clsx from "clsx";
import type { Headline } from "@/lib/data/content-schema";
import { SmileLine } from "../SmileLine/SmileLine";
import styles from "./Heading.module.scss";

export type HeadingLevel = 1 | 2 | 3 | 4;
export type HeadingSize = "displayXl" | "display" | "h1" | "h2" | "h3" | "h4";

export interface HeadingProps {
  level: HeadingLevel;
  size?: HeadingSize;
  /** before + italic clay accent + after. Plain text via `children` instead. */
  headline?: Headline;
  children?: React.ReactNode;
  /** Smile line under the accent word: the page's main headline only. */
  smile?: boolean;
  /** Rise line by line when it enters the viewport. */
  reveal?: boolean;
  align?: "start" | "center";
  /** For aria-labelledby on the surrounding section. */
  id?: string;
  className?: string;
}

const sizeClass: Record<HeadingSize, string | undefined> = {
  displayXl: styles.headingDisplayXl,
  display: styles.headingDisplay,
  h1: styles.headingH1,
  h2: styles.headingH2,
  h3: styles.headingH3,
  h4: styles.headingH4,
};

const defaultSize: Record<HeadingLevel, HeadingSize> = { 1: "h1", 2: "h2", 3: "h3", 4: "h4" };

/** Every headline carries one italic clay word; the smile line marks the main one. */
export function Heading({
  level,
  size,
  headline,
  children,
  smile = false,
  reveal = false,
  align = "start",
  id,
  className,
}: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className={clsx(
        styles.heading,
        sizeClass[size ?? defaultSize[level]],
        align === "center" && styles.headingCenter,
        className,
      )}
      {...(reveal ? { "data-reveal": "rise" } : {})}
    >
      {headline ? (
        <>
          {headline.before}
          <em className={styles.headingAccent}>
            {headline.accent}
            {smile ? <SmileLine variant="underline" draw /> : null}
          </em>
          {headline.after}
        </>
      ) : (
        children
      )}
    </Tag>
  );
}
