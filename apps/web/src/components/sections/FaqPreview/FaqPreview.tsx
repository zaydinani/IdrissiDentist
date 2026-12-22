import { ArrowRight } from "lucide-react";
import type { HomeContent } from "@/lib/data/content-schema";
import { Container } from "@/components/layout/Container/Container";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { FaqList } from "../FaqList/FaqList";
import styles from "./FaqPreview.module.scss";

export interface FaqPreviewProps {
  content: HomeContent["faq"];
}

/** The four questions asked most at the desk, with a link to the full FAQ. */
export function FaqPreview({ content }: FaqPreviewProps) {
  return (
    <section className={styles.faqPreview} aria-labelledby="faq-title">
      <Container className={styles.faqPreviewInner}>
        <div className={styles.faqPreviewHead}>
          <Heading id="faq-title" level={2} headline={content.headline} reveal />
          <p className={styles.faqPreviewIntro}>{content.intro}</p>
          <Button
            href="/faq"
            variant="secondary"
            icon={<Icon icon={ArrowRight} size="sm" flipInRtl />}
            iconPosition="end"
          >
            {content.allLink}
          </Button>
        </div>
        <FaqList
          className={styles.faqPreviewList}
          idPrefix="home-faq-"
          defaultOpen={content.items[0]?.id}
          items={content.items.map((item) => ({
            id: item.id,
            question: item.question,
            answer: item.answer,
          }))}
        />
      </Container>
    </section>
  );
}
