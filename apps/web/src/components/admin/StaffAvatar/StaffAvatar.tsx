import clsx from "clsx";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Media } from "@/components/ui/Media/Media";
import styles from "./StaffAvatar.module.scss";

/** Demo staff with a portrait (the same models as the public Team page, all placeholders). */
const PHOTOS = new Set(["salma-idrissi", "youssef-bennani", "imane", "khadija"]);

export interface StaffAvatarProps {
  /** Practitioner or staff record id; a photo exists for the four demo people. */
  id?: string | null;
  name: string;
  size?: "sm" | "md";
  className?: string;
}

const sizeClass = { sm: styles.staffAvatarSm, md: styles.staffAvatarMd } as const;

/** A person in a small arch: their portrait when there is one, else their initial. */
export function StaffAvatar({ id, name, size = "md", className }: StaffAvatarProps) {
  const bare = name.replace(/^Dr\.?\s+/i, "").trim();
  const initial = bare.charAt(0).toUpperCase();
  // Staff accounts have database ids, so the demo portrait is also found by name.
  const slug = bare.toLowerCase().replace(/\s+/g, "-");
  const photo = id && PHOTOS.has(id) ? id : PHOTOS.has(slug) ? slug : null;
  const media: MediaData | null = photo
    ? {
        src: `/images/team/${photo}`,
        alt: "",
        width: 640,
        height: 853,
        ratio: "3:4",
        placeholder: true,
        widths: [640],
      }
    : null;
  return (
    <span className={clsx(styles.staffAvatar, sizeClass[size], className)} aria-hidden="true">
      {media ? (
        <Media media={media} sizes="48px" fill className={styles.staffAvatarPhoto} />
      ) : (
        <span className={styles.staffAvatarInitial}>{initial}</span>
      )}
    </span>
  );
}
