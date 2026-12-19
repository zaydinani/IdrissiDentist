import { ViewTransition } from "react";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Arch } from "@/components/ui/Arch/Arch";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import { TextLink } from "@/components/ui/TextLink/TextLink";
import styles from "./CareRow.module.scss";

export interface CareRowProps {
  /** Filter key on /care ("everyday"); hidden by CareFilter when another is chosen. */
  category: string;
  /** "01 · Everyday" */
  eyebrow: string;
  /** Sage eyebrow and arch for children and straightening, sand and clay for the rest. */
  tone?: "sand" | "sage";
  name: string;
  summary: string;
  /** First item is bold: "Usually 1 visit", "30–40 min", "Dr. Idrissi". */
  meta: string[];
  tags: string[];
  photo: MediaData;
  view: { href: string; label: string };
  /** Shared name with the treatment page hero, so the photo morphs between the two pages. */
  morphName?: string;
  book: { href: string; label: string };
  className?: string;
}

/** One treatment on /care: arch photo, what it is in a line, plain facts, then the way in. */
export function CareRow({
  category,
  eyebrow,
  tone = "sand",
  name,
  summary,
  meta,
  tags,
  photo,
  view,
  book,
  morphName,
  className,
}: CareRowProps) {
  return (
    <li
      className={clsx(styles.careRow, className)}
      data-category={category}
      data-reveal="rise"
      data-lift=""
    >
      <ViewTransition name={morphName} share="morph" default="none">
        <Arch
          ratio="4:3"
          tone={tone === "sage" ? "sage" : "tan"}
          bottom="none"
          className={styles.careRowPhoto}
        >
          <Media media={photo} sizes="(min-width: 1024px) 220px, 90vw" fill />
        </Arch>
      </ViewTransition>
      <div className={styles.careRowBody}>
        <p className={clsx(styles.careRowEyebrow, tone === "sage" && styles.careRowEyebrowSage)}>
          {eyebrow}
        </p>
        <h2 className={styles.careRowName}>{name}</h2>
        <p className={styles.careRowSummary}>{summary}</p>
        <ul className={styles.careRowMeta} role="list">
          {meta.map((m) => (
            <li key={m} className={styles.careRowMetaItem}>
              {m}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.careRowActions}>
        <ul className={styles.careRowTags} role="list">
          {tags.map((t) => (
            <li key={t} className={styles.careRowTag}>
              {t}
            </li>
          ))}
        </ul>
        <div className={styles.careRowButtons}>
          <Button
            href={view.href}
            variant="strong"
            icon={<Icon icon={ArrowRight} size="sm" flipInRtl />}
            iconPosition="end"
          >
            {view.label}
            <span className={styles.careRowHidden}> · {name}</span>
          </Button>
          <TextLink href={book.href}>
            {book.label}
            <span className={styles.careRowHidden}> · {name}</span>
          </TextLink>
        </div>
      </div>
    </li>
  );
}
