import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Arch } from "@/components/ui/Arch/Arch";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import { TextLink } from "@/components/ui/TextLink/TextLink";
import styles from "./DentistCard.module.scss";

export interface DentistCardProps {
  /** "Who does it" */
  eyebrow: string;
  name: string;
  /** "General dentist · Monday to Saturday · Darija, French…" */
  details: string;
  photo: MediaData;
  link: { href: string; label: string };
  className?: string;
}

/** The dentist behind a treatment: a sage panel with an arch portrait (care pages). */
export function DentistCard({ eyebrow, name, details, photo, link, className }: DentistCardProps) {
  return (
    <article
      className={clsx(styles.dentistCard, className)}
      data-scheme="sage"
      data-reveal="settle"
    >
      <Arch ratio="1:1" tone="sage" bottom="none">
        <Media media={photo} sizes="(min-width: 1024px) 300px, 90vw" fill />
      </Arch>
      <div className={styles.dentistCardBody}>
        <p className={styles.dentistCardEyebrow}>{eyebrow}</p>
        <h2 className={styles.dentistCardName}>{name}</h2>
        <p className={styles.dentistCardDetails}>{details}</p>
        <TextLink href={link.href} className={styles.dentistCardLink}>
          {link.label}
          <Icon icon={ArrowRight} size="sm" flipInRtl />
        </TextLink>
      </div>
    </article>
  );
}
