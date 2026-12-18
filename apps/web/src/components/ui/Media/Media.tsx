import clsx from "clsx";
import type { Media as MediaData } from "@/lib/data/schemas";
import styles from "./Media.module.scss";

export interface MediaProps {
  media: MediaData;
  /** Layout width hint for the browser, e.g. "(min-width: 1024px) 40vw, 90vw". */
  sizes: string;
  /** Above-the-fold hero image: eager, high priority. */
  priority?: boolean;
  /** Fill the parent (Arch, tile) instead of keeping the media's own ratio. */
  fill?: boolean;
  className?: string;
}

const ratioClass: Record<MediaData["ratio"], string | undefined> = {
  "4:5": styles.mediaRatio45,
  "3:4": styles.mediaRatio34,
  "1:1": styles.mediaRatio11,
  "16:9": styles.mediaRatio169,
  "4:3": styles.mediaRatio43,
};

/**
 * The only way images enter the page: pre-sized WebP files with srcset, real alt text,
 * fixed ratio per slot (no layout shift), lazy below the fold. Until a photo exists the
 * slot shows a tinted frame with the alt text, as in the approved design.
 */
export function Media({ media, sizes, priority = false, fill = false, className }: MediaProps) {
  const classes = clsx(styles.media, fill ? styles.mediaFill : ratioClass[media.ratio], className);

  if (media.widths.length === 0) {
    return (
      <div className={clsx(classes, styles.mediaPending)} role="img" aria-label={media.alt}>
        <span className={styles.mediaPendingLabel} aria-hidden="true">
          {media.alt}
        </span>
      </div>
    );
  }

  const largest = media.widths[media.widths.length - 1];
  const srcSet = media.widths.map((w) => `${media.src}-${w}.webp ${w}w`).join(", ");
  return (
    // Plain <img>: files are already optimised by scripts/optimize-images.mjs.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={classes}
      src={`${media.src}-${largest}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      alt={media.alt}
      width={media.width}
      height={media.height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding={priority ? "sync" : "async"}
      data-placeholder={media.placeholder || undefined}
    />
  );
}
