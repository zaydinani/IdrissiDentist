import { Check } from "lucide-react";
import type { HomeContent } from "@/lib/data/content-schema";
import { Container } from "@/components/layout/Container/Container";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./ClearPlans.module.scss";

export interface ClearPlansProps {
  content: HomeContent["plans"];
}

/** Insurance and payment facts beside a table of visit lengths. Never a price list. */
export function ClearPlans({ content }: ClearPlansProps) {
  return (
    <section className={styles.clearPlans} aria-labelledby="plans-title">
      <Container className={styles.clearPlansInner}>
        <Heading id="plans-title" level={2} headline={content.headline} align="center" reveal />
        <div className={styles.clearPlansGrid}>
          <div className={styles.clearPlansInsurance} data-scheme="clay" data-reveal="rise">
            <h3 className={styles.clearPlansTitle}>{content.insuranceTitle}</h3>
            <p className={styles.clearPlansText}>{content.insuranceText}</p>
            <ul className={styles.clearPlansPoints}>
              {content.points.map((point) => (
                <li key={point} className={styles.clearPlansPoint}>
                  <span className={styles.clearPlansCheck} aria-hidden="true">
                    <Icon icon={Check} size="sm" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.clearPlansTimes} data-reveal="rise">
            <table className={styles.clearPlansTable}>
              <caption className={styles.clearPlansCaption}>{content.durationsCaption}</caption>
              <thead>
                <tr>
                  {content.columns.map((col, i) => (
                    <th
                      key={col}
                      scope="col"
                      className={i === 0 ? styles.clearPlansHeadFirst : styles.clearPlansHead}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {content.rows.map((row) => (
                  <tr key={row.label} className={styles.clearPlansRow}>
                    <th scope="row" className={styles.clearPlansCellFirst}>
                      {row.label}
                    </th>
                    <td className={styles.clearPlansCell} dir="auto">
                      {row.visit}
                    </td>
                    <td className={styles.clearPlansCell} dir="auto">
                      {row.visits}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.clearPlansNote}>{content.note}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
