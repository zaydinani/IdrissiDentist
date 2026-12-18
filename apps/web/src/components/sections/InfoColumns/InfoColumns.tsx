import clsx from "clsx";
import type { Headline } from "@/lib/data/content-schema";
import { Container } from "@/components/layout/Container/Container";
import { Heading } from "@/components/ui/Heading/Heading";
import styles from "./InfoColumns.module.scss";

export interface InfoColumn {
  /** Small clay question above the answer ("Does it hurt?"). */
  label?: string;
  title: string;
  text: string;
}

export interface InfoColumnsProps {
  items: InfoColumn[];
  headline?: Headline;
  intro?: string;
  id?: string;
  className?: string;
}

/** Dark band of three short answers, split by hairlines. */
export function InfoColumns({
  items,
  headline,
  intro,
  id = "info-title",
  className,
}: InfoColumnsProps) {
  return (
    <section
      className={clsx(styles.infoColumns, className)}
      data-scheme="ink"
      {...(headline ? { "aria-labelledby": id } : {})}
    >
      <Container className={styles.infoColumnsInner}>
        {headline ? (
          <div className={styles.infoColumnsHead}>
            <Heading id={id} level={2} size="h2" headline={headline} reveal />
            {intro ? <p className={styles.infoColumnsIntro}>{intro}</p> : null}
          </div>
        ) : null}
        <ul className={styles.infoColumnsList}>
          {items.map((item) => (
            <li key={item.title} className={styles.infoColumnsItem} data-reveal="rise">
              {item.label ? <p className={styles.infoColumnsLabel}>{item.label}</p> : null}
              <h3 className={styles.infoColumnsTitle}>{item.title}</h3>
              <p className={styles.infoColumnsText}>{item.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
