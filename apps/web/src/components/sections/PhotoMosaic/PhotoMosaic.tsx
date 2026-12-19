import clsx from "clsx";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Arch } from "@/components/ui/Arch/Arch";
import { Media } from "@/components/ui/Media/Media";
import styles from "./PhotoMosaic.module.scss";

export interface PhotoMosaicProps {
  /** Four photos: tall arch, two stacked tiles, tall arch. */
  photos: [MediaData, MediaData, MediaData, MediaData];
  /** At the top of the page: load the photos right away (they are the largest paint). */
  priority?: boolean;
  className?: string;
}

/** The clinic in four pictures: two arches like doorways, two rooms between them. */
export function PhotoMosaic({ photos, priority = false, className }: PhotoMosaicProps) {
  const [first, second, third, fourth] = photos;
  return (
    <div className={clsx(styles.photoMosaic, className)}>
      <Arch ratio="3:4" tone="tan" bottom="md" className={styles.photoMosaicStart}>
        <Media media={first} sizes="(min-width: 1024px) 34vw, 50vw" priority={priority} fill />
      </Arch>
      <div className={styles.photoMosaicMiddle}>
        <div className={styles.photoMosaicTile} data-scheme="sage">
          <Media media={second} sizes="(min-width: 1024px) 26vw, 45vw" priority={priority} fill />
        </div>
        <div className={styles.photoMosaicTile} data-scheme="sand">
          <Media media={third} sizes="(min-width: 1024px) 26vw, 45vw" priority={priority} fill />
        </div>
      </div>
      <Arch ratio="3:4" tone="sand" bottom="md" className={styles.photoMosaicEnd}>
        <Media media={fourth} sizes="(min-width: 1024px) 34vw, 50vw" priority={priority} fill />
      </Arch>
    </div>
  );
}
