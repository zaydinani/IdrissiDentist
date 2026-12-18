import clsx from "clsx";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Arch, type ArchTone } from "@/components/ui/Arch/Arch";
import { Media } from "@/components/ui/Media/Media";
import styles from "./PersonCard.module.scss";

export type PersonCardSize = "sm" | "md";

export interface PersonCardProps {
  name: string;
  role: string;
  photo: MediaData;
  tone?: ArchTone;
  size?: PersonCardSize;
  /** Heading level for the name inside the page outline. */
  level?: 2 | 3;
  /** Extra lines under the role: bio, languages, a link. */
  children?: React.ReactNode;
  /** Photo beside the text instead of above it. */
  horizontal?: boolean;
  className?: string;
}

/** A person in an arch: photo, name in Fraunces, role in small type. */
export function PersonCard({
  name,
  role,
  photo,
  tone = "sand",
  size = "md",
  level = 3,
  children,
  horizontal = false,
  className,
}: PersonCardProps) {
  const Name = `h${level}` as const;
  return (
    <article
      className={clsx(styles.personCard, horizontal && styles.personCardHorizontal, className)}
    >
      <div className={size === "sm" ? styles.personCardPhotoSm : styles.personCardPhoto}>
        <Arch ratio="4:5" tone={tone} bottom="md">
          <Media
            media={photo}
            sizes={size === "sm" ? "200px" : "(min-width: 1024px) 25vw, 45vw"}
            fill
          />
        </Arch>
      </div>
      <div className={styles.personCardBody}>
        <Name className={size === "sm" ? styles.personCardNameSm : styles.personCardName}>
          {name}
        </Name>
        <p className={styles.personCardRole}>{role}</p>
        {children}
      </div>
    </article>
  );
}
