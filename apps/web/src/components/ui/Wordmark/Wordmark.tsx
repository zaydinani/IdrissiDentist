import clsx from "clsx";
import { brand } from "@/brand.config";
import { SmileLine } from "../SmileLine/SmileLine";
import styles from "./Wordmark.module.scss";

export type WordmarkSize = "sm" | "md" | "xl";

export interface WordmarkProps {
  size?: WordmarkSize;
  /** Hide the "Cabinet dentaire" line (tight spaces). */
  compact?: boolean;
  className?: string;
}

const sizeClass: Record<WordmarkSize, string | undefined> = {
  sm: styles.wordmarkSm,
  md: styles.wordmarkMd,
  xl: styles.wordmarkXl,
};

/**
 * "Idrissi" with the smile line under the "ss". Splits the short name around its first
 * "ss" so a buyer's name without one still renders (line goes under the whole word).
 */
export function Wordmark({ size = "md", compact = false, className }: WordmarkProps) {
  const name = brand.shortName;
  const at = name.toLowerCase().indexOf("ss");
  const parts =
    at >= 0 ? [name.slice(0, at), name.slice(at, at + 2), name.slice(at + 2)] : ["", name, ""];

  return (
    <span className={clsx(styles.wordmark, sizeClass[size], className)} lang="fr">
      <span className={styles.wordmarkName} translate="no">
        {parts[0]}
        <span className={styles.wordmarkSmile}>
          {parts[1]}
          <SmileLine variant="underline" />
        </span>
        {parts[2]}
      </span>
      {compact ? null : (
        <>
          {" "}
          <span className={styles.wordmarkTagline}>{brand.tagline}</span>
        </>
      )}
    </span>
  );
}
