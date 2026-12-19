import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Arch } from "@/components/ui/Arch/Arch";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import { TextLink } from "@/components/ui/TextLink/TextLink";
import styles from "./PanelCard.module.scss";

export type PanelCardLayout = "stack" | "side";
export type PanelCardTone = "sage" | "surface";

export interface PanelCardProps {
  /** "Who does it", "Reception", "For children" */
  eyebrow: string;
  title: string;
  text?: string;
  photo: MediaData;
  /** stack: arch on top (care pages). side: arch beside the text (team desk, children). */
  layout?: PanelCardLayout;
  /** sage panel, or a white card on the cream page. */
  tone?: PanelCardTone;
  /** Clay eyebrow instead of muted (children card). */
  accentEyebrow?: boolean;
  level?: 2 | 3;
  link?: { href: string; label: string };
  /** Extra lines under the text: languages, small print. */
  children?: React.ReactNode;
  className?: string;
}

const layoutClass: Record<PanelCardLayout, string | undefined> = {
  stack: styles.panelCardStack,
  side: styles.panelCardSide,
};

/** A soft panel with an arch photo: the dentist behind a treatment, the desk team, children. */
export function PanelCard({
  eyebrow,
  title,
  text,
  photo,
  layout = "stack",
  tone = "sage",
  accentEyebrow = false,
  level = 2,
  link,
  children,
  className,
}: PanelCardProps) {
  const Title = `h${level}` as const;
  return (
    <article
      className={clsx(styles.panelCard, layoutClass[layout], className)}
      {...(tone === "sage" ? { "data-scheme": "sage" } : {})}
      data-reveal="settle"
      data-lift=""
    >
      <div className={styles.panelCardPhoto}>
        <Arch
          ratio={layout === "side" ? "3:4" : "1:1"}
          tone={tone === "sage" ? "sage" : "tan"}
          bottom="none"
        >
          <Media
            media={photo}
            sizes={
              layout === "side"
                ? "(min-width: 1024px) 200px, 40vw"
                : "(min-width: 1024px) 300px, 90vw"
            }
            fill
          />
        </Arch>
      </div>
      <div className={styles.panelCardBody}>
        <p
          className={clsx(styles.panelCardEyebrow, accentEyebrow && styles.panelCardEyebrowAccent)}
        >
          {eyebrow}
        </p>
        <Title className={styles.panelCardTitle}>{title}</Title>
        {text ? <p className={styles.panelCardText}>{text}</p> : null}
        {children}
        {link ? (
          <TextLink href={link.href} className={styles.panelCardLink}>
            {link.label}
            <Icon icon={ArrowRight} size="sm" flipInRtl />
          </TextLink>
        ) : null}
      </div>
    </article>
  );
}
