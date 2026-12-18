import clsx from "clsx";
import { MapPin, MessageCircle } from "lucide-react";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import styles from "./MapBlock.module.scss";

export interface MapBlockProps {
  /** Static map image (placeholder until the owner supplies one: D-23). */
  map: MediaData;
  /** Links shown under the map; omit both to show the map alone. */
  open?: { href: string; label: string };
  whatsapp?: { href: string; label: string };
  className?: string;
}

/** A static map picture and plain links. No map script, so nothing loads before cookie consent. */
export function MapBlock({ map, open, whatsapp, className }: MapBlockProps) {
  return (
    <div className={clsx(styles.mapBlock, className)}>
      <div className={styles.mapBlockFrame}>
        <Media media={map} sizes="(min-width: 1024px) 45vw, 95vw" fill />
      </div>
      {open || whatsapp ? (
        <div className={styles.mapBlockActions}>
          {open ? (
            <Button href={open.href} variant="secondary" icon={<Icon icon={MapPin} size="sm" />}>
              {open.label}
            </Button>
          ) : null}
          {whatsapp ? (
            <Button
              href={whatsapp.href}
              variant="ghost"
              icon={<Icon icon={MessageCircle} size="sm" />}
            >
              {whatsapp.label}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
