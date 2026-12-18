import type { HomeContent } from "@/lib/data/content-schema";
import { Container } from "@/components/layout/Container/Container";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { TimeBar } from "@/components/ui/TimeBar/TimeBar";
import styles from "./FirstVisitBand.module.scss";

export interface FirstVisitBandProps {
  content: HomeContent["firstVisit"];
}

const stepTone = [
  styles.firstVisitBandNumberOne,
  styles.firstVisitBandNumberTwo,
  styles.firstVisitBandNumberThree,
];

/** Dark band: 30 minutes in three parts, on a time bar that grows in. Handles the fear first. */
export function FirstVisitBand({ content }: FirstVisitBandProps) {
  return (
    <section
      className={styles.firstVisitBand}
      data-scheme="ink"
      aria-labelledby="first-visit-title"
    >
      <Container className={styles.firstVisitBandInner}>
        <div className={styles.firstVisitBandHead}>
          <Heading
            id="first-visit-title"
            level={2}
            size="display"
            headline={content.headline}
            reveal
          />
          <p className={styles.firstVisitBandIntro}>{content.intro}</p>
        </div>
        <TimeBar ticks={content.ticks} label={content.timeBarLabel} />
        <ol className={styles.firstVisitBandSteps}>
          {content.steps.map((step, i) => (
            <li key={step.title} className={styles.firstVisitBandStep} data-reveal="rise">
              <div className={styles.firstVisitBandStepHead}>
                <span className={stepTone[i]} aria-hidden="true">
                  {i + 1}
                </span>
                <span className={styles.firstVisitBandMinutes}>{step.minutes}</span>
              </div>
              <h3 className={styles.firstVisitBandStepTitle}>{step.title}</h3>
              <p className={styles.firstVisitBandStepText}>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.firstVisitBandFoot}>
          <Button href="/first-visit" size="lg">
            {content.cta}
          </Button>
          <p className={styles.firstVisitBandNote}>{content.nervous}</p>
        </div>
      </Container>
    </section>
  );
}
