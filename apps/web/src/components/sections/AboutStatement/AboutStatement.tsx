import type { HomeContent } from "@/lib/data/content-schema";
import { SMILE_PATH, SMILE_VIEWBOX } from "@/lib/brand/smile";
import { Container } from "@/components/layout/Container/Container";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { StatGrid } from "@/components/ui/StatGrid/StatGrid";
import styles from "./AboutStatement.module.scss";

export interface AboutStatementProps {
  content: HomeContent["about"];
  /** Real numbers: opening year, bookable dentists, languages spoken. */
  numbers: { since: number; dentists: number; languages: number; firstVisitMinutes: number };
}

/** One large sentence with two small inline shapes (an arch, the smile), then four facts. */
export function AboutStatement({ content, numbers }: AboutStatementProps) {
  return (
    <section className={styles.aboutStatement} aria-labelledby="about-title">
      <Container className={styles.aboutStatementInner}>
        <div className={styles.aboutStatementLead}>
          <Eyebrow tone="muted" as="p">
            <span id="about-title">{content.eyebrow}</span>
          </Eyebrow>
          <p className={styles.aboutStatementText} data-reveal="rise">
            {content.lead}
            <span
              className={styles.aboutStatementArch}
              aria-hidden="true"
              data-arch=""
              data-reveal="wiggle"
            >
              <svg className={styles.aboutStatementShape} viewBox="0 0 60 40" focusable="false">
                <path d="M12 40V24a18 18 0 0 1 36 0v16" />
              </svg>
            </span>
            {content.middle}
            <em className={styles.aboutStatementAccent}>{content.accent}</em>
            {content.afterAccent}
            <span
              className={styles.aboutStatementSmile}
              aria-hidden="true"
              data-arch=""
              data-reveal="wiggle"
            >
              <svg
                className={styles.aboutStatementShape}
                viewBox={`0 0 ${SMILE_VIEWBOX.width} ${SMILE_VIEWBOX.height}`}
                focusable="false"
              >
                <path d={SMILE_PATH} />
              </svg>
            </span>
            {content.end}
          </p>
        </div>
        <StatGrid
          items={[
            { value: String(numbers.since), caption: content.stats.since },
            { value: String(numbers.dentists), caption: content.stats.dentists },
            { value: String(numbers.languages), caption: content.stats.languages },
            {
              value: String(numbers.firstVisitMinutes),
              unit: content.stats.minutesUnit,
              caption: content.stats.firstVisit,
            },
          ]}
        />
      </Container>
    </section>
  );
}
