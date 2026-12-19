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

interface Piece {
  text: string;
  accent?: boolean;
}

/** Splits before + accent + after into the lines the copy breaks with "\n". */
function linesOf(headline: Headline): Piece[][] {
  const lines: Piece[][] = [[]];
  const push = (text: string, accent = false) =>
    text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines.at(-1)?.push({ text: part, accent });
    });
  push(headline.before);
  push(headline.accent, true);
  push(headline.after);
  return lines.filter((l) => l.length);
}

/**
 * Every headline carries one italic clay word; the smile line marks the main one.
 * Headlines rise in line by line when they come into view; the clay word comes last and its
 * smile underline draws under it.
 */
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
      {...(headline ? { "data-reveal": "lines" } : reveal ? { "data-reveal": "rise" } : {})}
    >
      {headline
        ? (() => {
            const lines = linesOf(headline);
            const accentDelay = lines.length;
            return lines.map((line, i) => (
              <span
                key={i}
                className={styles.headingLine}
                data-line=""
                style={{ "--line": i } as React.CSSProperties}
              >
                {line.map((piece, j) =>
                  piece.accent ? (
                    <em
                      key={j}
                      className={styles.headingAccent}
                      data-line=""
                      style={
                        {
                          "--line": accentDelay,
                          "--draw-delay": `${accentDelay * 90 + 400}ms`,
                        } as React.CSSProperties
                      }
                    >
                      {piece.text}
                      {smile ? <SmileLine variant="underline" draw /> : null}
                    </em>
                  ) : (
                    <span key={j}>{piece.text}</span>
                  ),
                )}
              </span>
            ));
          })()
        : children}
    </Tag>
  );
}
