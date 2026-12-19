import type { HomeContent } from "@/lib/data/content-schema";
import type { Testimonial } from "@/lib/data/schemas";
import { Container } from "@/components/layout/Container/Container";
import { Heading } from "@/components/ui/Heading/Heading";
import styles from "./Testimonials.module.scss";

export interface TestimonialsProps {
  content: HomeContent["testimonials"];
  items: Testimonial[];
}

/** "Laila B." → "LB". Initials only: a face on an invented quote would mislead. */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

/**
 * Three quotes about care: first name and initial in a small arch, no photos, no stars, no
 * scores. Off with features.showTestimonials.
 */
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
                  <span
                    className={styles.testimonialsInitials}
                    aria-hidden="true"
                    data-arch=""
                    data-reveal="wiggle"
                  >
                    {initialsOf(item.author)}
                  </span>
                  <span>
                    {item.author}
                    {item.context ? `, ${item.context}` : null}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
