import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { Headline } from "@/lib/data/content-schema";
import { Link } from "@/lib/i18n/navigation";
import { Container } from "@/components/layout/Container/Container";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden/VisuallyHidden";
import styles from "./NextTimesBand.module.scss";

export interface NextTime {
  key: string;
  /** "Mon 21" */
  day: string;
  /** "10:30" */
  time: string;
  /** Accessible name, e.g. "Book Monday 21 December at 10:30". */
  label: string;
  /** /book with treatment, dentist, day and time already filled in. */
  href: string;
}

export interface NextTimesBandProps {
  headline: Headline;
  text: string;
  times: NextTime[];
  calendar: { href: string; label: string };
  /** Shown instead of the times when the next 8 weeks are full. */
  empty: string;
  id?: string;
  className?: string;
}

/** Clay booking band: the next three free times from the real calendar, each one a shortcut into /book. */
export function NextTimesBand({
  headline,
  text,
  times,
  calendar,
  empty,
  id = "next-times-title",
  className,
}: NextTimesBandProps) {
  return (
    <section className={clsx(styles.nextTimesOuter, className)} aria-labelledby={id}>
      <Container>
        <div className={styles.nextTimes} data-scheme="clay" data-reveal="rise">
          <SmileLine variant="art" className={styles.nextTimesSwoosh} />
          <div className={styles.nextTimesText}>
            <Heading id={id} level={2} size="h2" headline={headline} />
            <p className={styles.nextTimesLead}>{text}</p>
          </div>
          <div className={styles.nextTimesPick}>
            {times.length > 0 ? (
              <ul className={styles.nextTimesList}>
                {times.map((t) => (
                  <li key={t.key}>
                    <Link href={t.href} className={styles.nextTimesSlot} data-scheme="sand">
                      {/* Screen readers hear the full date; sighted users see the short form. */}
                      <VisuallyHidden>{t.label}</VisuallyHidden>
                      <span className={styles.nextTimesDay} aria-hidden="true">
                        {t.day}
                      </span>
                      <span className={styles.nextTimesTime} dir="ltr" aria-hidden="true">
                        {t.time}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.nextTimesEmpty}>{empty}</p>
            )}
            <Button
              href={calendar.href}
              variant="secondary"
              block
              icon={<Icon icon={ArrowRight} size="sm" flipInRtl />}
              iconPosition="end"
            >
              {calendar.label}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
