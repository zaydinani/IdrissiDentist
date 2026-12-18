import clsx from "clsx";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Container } from "@/components/layout/Container/Container";
import { Arch } from "@/components/ui/Arch/Arch";
import { Button } from "@/components/ui/Button/Button";
import { Media } from "@/components/ui/Media/Media";
import styles from "./DentistProfile.module.scss";

export interface DentistProfileProps {
  /** Anchor id, also used for the heading. */
  id: string;
  eyebrow: string;
  name: string;
  quote: string;
  bio: string;
  /** Speaks / At the clinic / Trained at. */
  facts: { label: string; value: string }[];
  book: { href: string; label: string };
  photo: MediaData;
  /** page: cream band, photo first. ink: dark band, photo last. */
  tone?: "page" | "ink";
  className?: string;
}

/** One dentist at length: quote, plain bio, three facts and a way to book with them. */
export function DentistProfile({
  id,
  eyebrow,
  name,
  quote,
  bio,
  facts,
  book,
  photo,
  tone = "page",
  className,
}: DentistProfileProps) {
  return (
    <section
      id={id}
      className={clsx(styles.dentistProfile, tone === "ink" && styles.dentistProfileInk, className)}
      aria-labelledby={`${id}-name`}
      {...(tone === "ink" ? { "data-scheme": "ink" } : {})}
    >
      <Container className={styles.dentistProfileGrid}>
        <div className={styles.dentistProfilePhoto} data-reveal="settle">
          <Arch ratio="4:5" tone={tone === "ink" ? "ink" : "tan"} bottom="md">
            <Media media={photo} sizes="(min-width: 1024px) 34vw, 90vw" fill />
          </Arch>
        </div>
        <div className={styles.dentistProfileBody} data-reveal="rise">
          <p className={styles.dentistProfileEyebrow}>{eyebrow}</p>
          <h2 id={`${id}-name`} className={styles.dentistProfileName}>
            {name}
          </h2>
          <blockquote className={styles.dentistProfileQuote}>
            <p>“{quote}”</p>
          </blockquote>
          <p className={styles.dentistProfileBio}>{bio}</p>
          <dl className={styles.dentistProfileFacts}>
            {facts.map((f) => (
              <div key={f.label} className={styles.dentistProfileFact}>
                <dt className={styles.dentistProfileFactLabel}>{f.label}</dt>
                <dd className={styles.dentistProfileFactValue}>{f.value}</dd>
              </div>
            ))}
          </dl>
          <Button href={book.href} variant={tone === "ink" ? "strong" : "primary"}>
            {book.label}
          </Button>
        </div>
      </Container>
    </section>
  );
}
