import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./CareLinkCards.module.scss";

export interface CareLinkCard {
  href: string;
  /** "02 · Everyday" */
  eyebrow: string;
  name: string;
}

export interface CareLinkCardsProps {
  items: CareLinkCard[];
  className?: string;
}

/** Sand, sage, ink: one scheme per card, in order, as in the design. */
const schemes = ["sand", "sage", "ink"] as const;

/** "Often next": three tall cards that each open another care page. */
export function CareLinkCards({ items, className }: CareLinkCardsProps) {
  return (
    <ul className={clsx(styles.careLinkCards, className)} role="list">
      {items.map((item, i) => (
        <li key={item.href} data-reveal="rise">
          <Link
            href={item.href}
            className={styles.careLinkCardsCard}
            data-lift=""
            data-scheme={schemes[i % schemes.length]}
          >
            <span className={styles.careLinkCardsEyebrow}>{item.eyebrow}</span>
            <span className={styles.careLinkCardsName}>
              {item.name}
              <Icon icon={ArrowRight} size="md" flipInRtl className={styles.careLinkCardsArrow} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
