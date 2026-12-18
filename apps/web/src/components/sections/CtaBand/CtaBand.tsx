import clsx from "clsx";
import type { Headline } from "@/lib/data/content-schema";
import { Container } from "@/components/layout/Container/Container";
import { Heading } from "@/components/ui/Heading/Heading";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./CtaBand.module.scss";

export type CtaBandTone = "clay" | "ink";
export type CtaBandLayout = "center" | "split";

export interface CtaBandProps {
  headline: Headline;
  text?: string;
  /** Buttons (verbs): Book, Call, WhatsApp… */
  children: React.ReactNode;
  tone?: CtaBandTone;
  layout?: CtaBandLayout;
  id?: string;
  className?: string;
}

const layoutClass: Record<CtaBandLayout, string | undefined> = {
  center: styles.ctaBandCenter,
  split: styles.ctaBandSplit,
};

/** Rounded closing band with the faint smile swoosh: one decision, a few verbs. */
export function CtaBand({
  headline,
  text,
  children,
  tone = "clay",
  layout = "center",
  id = "cta-title",
  className,
}: CtaBandProps) {
  return (
    <section className={clsx(styles.ctaBandOuter, className)} aria-labelledby={id}>
      <Container>
        <div
          className={clsx(styles.ctaBand, layoutClass[layout])}
          data-scheme={tone}
          data-reveal="rise"
        >
          <SmileLine variant="art" className={styles.ctaBandSwoosh} />
          <div className={styles.ctaBandText}>
            <Heading id={id} level={2} size="h2" headline={headline} />
            {text ? <p className={styles.ctaBandLead}>{text}</p> : null}
          </div>
          <div className={styles.ctaBandActions}>{children}</div>
        </div>
      </Container>
    </section>
  );
}
