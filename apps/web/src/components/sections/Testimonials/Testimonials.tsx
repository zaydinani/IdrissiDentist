import type { HomeContent } from "@/lib/data/content-schema";
import type { Testimonial } from "@/lib/data/schemas";
import { Container } from "@/components/layout/Container/Container";
import { Heading } from "@/components/ui/Heading/Heading";
import styles from "./Testimonials.module.scss";

export interface TestimonialsProps {
  content: HomeContent["testimonials"];
  items: Testimonial[];
}

/** Three quotes about care: first name and initial, no stars, no scores. Off with features.showTestimonials. */
export function Testimonials({ content, items }: TestimonialsProps) {
  if (items.length === 0) return null;
  return (
    <section className={styles.testimonials} aria-labelledby="testimonials-title">
      <Container className={styles.testimonialsInner}>
        <Heading id="testimonials-title" level={2} size="h2" headline={content.headline} reveal />
        <ul className={styles.testimonialsList}>
          {items.slice(0, 3).map((item, i) => (
            <li key={item.id} data-reveal="rise">
              <figure className={i === 1 ? styles.testimonialsCardSoft : styles.testimonialsCard}>
                <blockquote className={styles.testimonialsQuote}>“{item.quote}”</blockquote>
                <figcaption className={styles.testimonialsAuthor}>
                  {item.author}
                  {item.context ? `, ${item.context}` : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
