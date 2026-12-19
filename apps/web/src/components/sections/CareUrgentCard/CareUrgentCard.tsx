import clsx from "clsx";
import { ArrowRight, Phone } from "lucide-react";
import { Arch } from "@/components/ui/Arch/Arch";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import { TextLink } from "@/components/ui/TextLink/TextLink";
import styles from "./CareUrgentCard.module.scss";

export interface CareUrgentCardProps {
  /** "06 · Urgent" */
  eyebrow: string;
  name: string;
  text: string;
  call: { href: string; label: string };
  whatsapp: { href: string; label: string };
  /** First aid on /care/emergencies. Never a booking link. */
  more: { href: string; label: string };
  className?: string;
}

/** Emergencies on /care: a clay card that leads to the phone, never to online booking. */
export function CareUrgentCard({
  eyebrow,
  name,
  text,
  call,
  whatsapp,
  more,
  className,
}: CareUrgentCardProps) {
  return (
    <li
      className={clsx(styles.careUrgentCard, className)}
      data-category="urgent"
      data-scheme="clay"
      data-reveal="rise"
      data-lift=""
    >
      <Arch ratio="1:1" tone="ink" bottom="none" className={styles.careUrgentCardArch}>
        <span className={styles.careUrgentCardIcon} aria-hidden="true">
          <Icon icon={Phone} size="lg" />
        </span>
      </Arch>
      <div className={styles.careUrgentCardBody}>
        <p className={styles.careUrgentCardEyebrow}>{eyebrow}</p>
        <h2 className={styles.careUrgentCardName}>{name}</h2>
        <p className={styles.careUrgentCardText}>{text}</p>
      </div>
      <div className={styles.careUrgentCardActions}>
        <Button href={call.href}>{call.label}</Button>
        <Button href={whatsapp.href} variant="secondary">
          {whatsapp.label}
        </Button>
        <TextLink href={more.href} tone="inherit" className={styles.careUrgentCardMore}>
          {more.label}
          <Icon icon={ArrowRight} size="sm" flipInRtl />
        </TextLink>
      </div>
    </li>
  );
}
