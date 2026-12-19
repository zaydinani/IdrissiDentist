import type { HomeContent } from "@/lib/data/content-schema";
import type { BeforeAfterCase } from "@/lib/data/schemas";
import { Container } from "@/components/layout/Container/Container";
import { BeforeAfter } from "@/components/ui/BeforeAfter/BeforeAfter";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import styles from "./BeforeAfterPair.module.scss";

export interface BeforeAfterPairProps {
  content: HomeContent["beforeAfter"];
  cases: BeforeAfterCase[];
}

/** Two drag sliders, each with its treatment and visit count. Off with features.showBeforeAfter. */
export function BeforeAfterPair({ content, cases }: BeforeAfterPairProps) {
  if (cases.length === 0) return null;
  return (
    <section className={styles.beforeAfterPair} aria-labelledby="before-after-title">
      <Container className={styles.beforeAfterPairInner}>
        <div className={styles.beforeAfterPairHead}>
          <Eyebrow tone="muted" className={styles.beforeAfterPairEyebrow}>
            {content.eyebrow}
          </Eyebrow>
          <Heading
            id="before-after-title"
            level={2}
            headline={content.headline}
            align="center"
            reveal
          />
          <p className={styles.beforeAfterPairIntro}>{content.intro}</p>
        </div>
        <ul className={styles.beforeAfterPairList}>
          {cases.slice(0, 2).map((item) => (
            <li key={item.id} className={styles.beforeAfterPairCard} data-reveal="rise">
              <BeforeAfter
                before={item.before}
                after={item.after}
                labels={{
                  before: content.before,
                  after: content.after,
                  handle: `${content.handle}: ${item.treatment}`,
                }}
              />
              <div className={styles.beforeAfterPairCaption}>
                <h3 className={styles.beforeAfterPairTitle}>{item.treatment}</h3>
                <span className={styles.beforeAfterPairTag}>
                  {item.placeholder
                    ? content.demoImages
                    : `${item.visits} · ${content.withConsent}`}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
