import clsx from "clsx";
import styles from "./Arch.module.scss";

export type ArchRatio = "4:5" | "3:4" | "1:1" | "2:3" | "4:3";
/** sand: soft blush (home). tan: the warm sand of the inner-page photo frames. */
export type ArchTone = "sand" | "tan" | "sage" | "clay" | "ink" | "none";

export interface ArchProps {
  ratio?: ArchRatio;
  tone?: ArchTone;
  /** Bottom corner radius. */
  bottom?: "none" | "md" | "lg";
  className?: string;
  children?: React.ReactNode;
}

const ratioClass: Record<ArchRatio, string | undefined> = {
  "4:5": styles.archRatio45,
  "3:4": styles.archRatio34,
  "1:1": styles.archRatio11,
  "4:3": styles.archRatio43,
  "2:3": styles.archRatio23,
};

const toneClass: Record<ArchTone, string | undefined> = {
  sand: styles.archToneSand,
  tan: styles.archToneTan,
  sage: styles.archToneSage,
  clay: styles.archToneClay,
  ink: styles.archToneInk,
  none: undefined,
};

const bottomClass = {
  none: styles.archBottomNone,
  md: styles.archBottomMd,
  lg: styles.archBottomLg,
} as const;

/** The arch-topped frame, like a Tangier doorway. Photos and fills sit inside. */
export function Arch({
  ratio = "4:5",
  tone = "sand",
  bottom = "md",
  className,
  children,
}: ArchProps) {
  return (
    <div
      className={clsx(
        styles.arch,
        ratioClass[ratio],
        toneClass[tone],
        bottomClass[bottom],
        className,
      )}
      // Tan borrows the sand scheme's page colour, so dark mode gets its matching tone.
      {...(tone === "tan" ? { "data-scheme": "sand" } : {})}
    >
      {children}
    </div>
  );
}
