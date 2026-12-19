import { ArrowRight } from "lucide-react";
import type { HomeContent } from "@/lib/data/content-schema";
import type { WeeklyHours } from "@/lib/data/schemas";
import { Link } from "@/lib/i18n/navigation";
import { Container } from "@/components/layout/Container/Container";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import { SMILE_PATH } from "@/lib/brand/smile";
import { OpeningStatus } from "@/components/layout/OpeningStatus/OpeningStatus";
import styles from "./CareBento.module.scss";

export interface CareBentoProps {
  content: HomeContent["care"];
  hours: WeeklyHours;
  closures: { date: string; reason: string }[];
}

const Lines = ({ lines }: { lines: string[] }) =>
  lines.map((line, i) => (
    <span key={line} className={styles.careBentoLine}>
      {line}
      {i < lines.length - 1 ? " " : null}
    </span>
  ));

/** Six treatments as a bento of tiles, each one a link to its care page. No prices, no "most popular". */
export function CareBento({ content, hours, closures }: CareBentoProps) {
  const c = content;
  return (
    <section className={styles.careBento} aria-labelledby="care-title">
      <Container className={styles.careBentoInner}>
        <div className={styles.careBentoHead}>
          <h2 id="care-title" className={styles.careBentoTitle} data-reveal="rise">
            <Lines lines={c.headingLines} />
          </h2>
          <div className={styles.careBentoLead}>
            <p className={styles.careBentoLeadText}>{c.lead}</p>
            <Button
              href="/care"
              variant="secondary"
              icon={<Icon icon={ArrowRight} size="sm" flipInRtl />}
              iconPosition="end"
            >
              {c.allLink}
            </Button>
          </div>
        </div>

        <ul className={styles.careBentoGrid}>
          <li className={styles.careBentoCheckUps} data-reveal="rise">
            <Link href="/care/check-ups" className={styles.careBentoTile} data-lift="">
              <Media
                media={c.checkUps.photo}
                sizes="(min-width: 1024px) 25vw, 90vw"
                fill
                className={styles.careBentoPhotoFill}
              />
              <span className={styles.careBentoPill}>{c.checkUps.label}</span>
              <span className={styles.careBentoShade}>
                <span className={styles.careBentoName}>{c.checkUps.title}</span>
                <span className={styles.careBentoText}>{c.checkUps.text}</span>
              </span>
            </Link>
          </li>

          <li className={styles.careBentoFillings} data-scheme="clay" data-reveal="rise">
            <Link href="/care/fillings" className={styles.careBentoTile} data-lift="">
              <span className={styles.careBentoLabel}>{c.fillings.label}</span>
              <span className={styles.careBentoFigureRow}>
                <span className={styles.careBentoFigure} dir="auto">
                  {c.fillings.figure}
                </span>
                <span className={styles.careBentoFigureText}>{c.fillings.text}</span>
              </span>
            </Link>
          </li>

          <li className={styles.careBentoOrtho} data-scheme="sage" data-reveal="rise">
            <Link href="/care/orthodontics" className={styles.careBentoSplit} data-lift="">
              <span className={styles.careBentoSplitText}>
                <span className={styles.careBentoLabel}>{c.orthodontics.label}</span>
                <span className={styles.careBentoStack}>
                  <span className={styles.careBentoName}>{c.orthodontics.title}</span>
                  <span className={styles.careBentoText}>{c.orthodontics.text}</span>
                </span>
              </span>
              <span className={styles.careBentoSplitPhoto}>
                <Media media={c.orthodontics.photo} sizes="(min-width: 1024px) 25vw, 45vw" fill />
              </span>
            </Link>
          </li>

          <li className={styles.careBentoCrowns} data-scheme="ink" data-reveal="rise">
            <Link href="/care/crowns-implants" className={styles.careBentoTile} data-lift="">
              <span className={styles.careBentoLabelAccent}>{c.crowns.label}</span>
              <svg
                className={styles.careBentoArt}
                viewBox="0 0 120 120"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M20 108V58a40 40 0 0 1 80 0v50" />
                <path
                  className={styles.careBentoArtSmile}
                  d={SMILE_PATH}
                  transform="translate(30 58) scale(0.3)"
                />
              </svg>
              <span className={styles.careBentoStack}>
                <span className={styles.careBentoNameSm}>
                  <Lines lines={c.crowns.titleLines} />
                </span>
                <span className={styles.careBentoText}>{c.crowns.text}</span>
              </span>
            </Link>
          </li>

          <li className={styles.careBentoChildren} data-scheme="sand" data-reveal="rise">
            <Link href="/care/children" className={styles.careBentoTile} data-lift="">
              <span className={styles.careBentoLabel}>{c.children.label}</span>
              <span className={styles.careBentoStack}>
                <span className={styles.careBentoNameSm}>
                  <Lines lines={c.children.titleLines} />
                </span>
                <span className={styles.careBentoItalic}>{c.children.text}</span>
              </span>
            </Link>
          </li>

          <li className={styles.careBentoEmergency} data-reveal="rise">
            <Link href="/care/emergencies" className={styles.careBentoTile} data-lift="">
              <OpeningStatus hours={hours} closures={closures} compact />
              <span className={styles.careBentoStack}>
                <span className={styles.careBentoNameSm}>
                  <Lines lines={c.emergencies.titleLines} />
                </span>
                <span className={styles.careBentoItalicAccent}>{c.emergencies.text}</span>
              </span>
            </Link>
          </li>
        </ul>
      </Container>
    </section>
  );
}
