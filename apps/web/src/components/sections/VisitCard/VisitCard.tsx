import { MapPin } from "lucide-react";
import type { HomeContent } from "@/lib/data/content-schema";
import { Button } from "@/components/ui/Button/Button";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import { HoursTable, type HoursRow } from "../HoursTable/HoursTable";
import styles from "./VisitCard.module.scss";

export interface VisitCardProps {
  content: HomeContent["visit"];
  address: { street: string; district: string };
  hours: HoursRow[];
  mapUrl: string;
}

/** Photo card fading to ink: address, weekly hours (today marked), access, directions. */
export function VisitCard({ content, address, hours, mapUrl }: VisitCardProps) {
  return (
    <div className={styles.visitCard} data-scheme="ink">
      <Media
        media={content.photo}
        sizes="(min-width: 1024px) 45vw, 95vw"
        fill
        className={styles.visitCardPhoto}
      />
      <div className={styles.visitCardBody}>
        <Eyebrow>{content.eyebrow}</Eyebrow>
        <address className={styles.visitCardAddress}>
          <span>
            {address.street}, {content.floor}
          </span>
          <span className={styles.visitCardDistrict}>{address.district}</span>
        </address>
        <div className={styles.visitCardHours}>
          <HoursTable rows={hours} todayLabel={content.today} />
        </div>
        <p className={styles.visitCardAccess}>{content.access}</p>
        <Button href={mapUrl} variant="secondary" icon={<Icon icon={MapPin} size="sm" />}>
          {content.directions}
        </Button>
      </div>
    </div>
  );
}
