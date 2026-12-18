import clsx from "clsx";
import styles from "./Skeleton.module.scss";

export type SkeletonShape = "text" | "title" | "pill" | "block" | "circle";

export interface SkeletonProps {
  shape?: SkeletonShape;
  /** Repeat the shape (text lines, pills in a row). */
  count?: number;
  className?: string;
}

const shapeClass: Record<SkeletonShape, string | undefined> = {
  text: styles.skeletonText,
  title: styles.skeletonTitle,
  pill: styles.skeletonPill,
  block: styles.skeletonBlock,
  circle: styles.skeletonCircle,
};

/** Loading placeholder that keeps the final layout (no spinners). */
export function Skeleton({ shape = "text", count = 1, className }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={clsx(styles.skeleton, shapeClass[shape], className)}
          aria-hidden="true"
        />
      ))}
    </>
  );
}
