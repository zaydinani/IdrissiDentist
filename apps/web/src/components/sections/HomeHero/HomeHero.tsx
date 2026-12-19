import { Phone } from "lucide-react";
import type { HomeContent } from "@/lib/data/content-schema";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Container } from "@/components/layout/Container/Container";
import { Arch } from "@/components/ui/Arch/Arch";
import { Button } from "@/components/ui/Button/Button";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import { RoundBadge } from "@/components/ui/RoundBadge/RoundBadge";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./HomeHero.module.scss";

export interface HomeHeroProps {
  content: HomeContent["hero"];
  photo: MediaData;
  /** From the real calendar: "Tue 16" + "4 times left". Hidden when nothing is free. */
  nextFree: { day: string; detail: string } | null;
  labels: { book: string; call: string };
  phoneHref: string;
}

/** Dark editorial hero: soft watermark word, headline, Dr. Idrissi in an arch, real next free day. */
export function HomeHero({ content, photo, nextFree, labels, phoneHref }: HomeHeroProps) {
  return (
    <section className={styles.homeHero} data-scheme="ink" aria-labelledby="home-title">
      <Container className={styles.homeHeroInner}>
        <p className={styles.homeHeroWatermark} aria-hidden="true" data-reveal="fade">
          {content.watermark}
        </p>
        <div className={styles.homeHeroRow}>
          <div className={styles.homeHeroText} data-reveal="rise">
            <Eyebrow>{content.eyebrow}</Eyebrow>
            <Heading id="home-title" level={1} size="h1" headline={content.headline} smile />
            <p className={styles.homeHeroIntro}>{content.intro}</p>
          </div>

          <div className={styles.homeHeroPhoto} data-reveal="settle">
            <Arch ratio="4:5" tone="sand" bottom="none" />
            {/* The portrait sits in front of the arch, not inside it, so her head and
                shoulders can rise over its top edge. */}
            <div className={styles.homeHeroPortrait}>
              <Media
                media={photo}
                sizes="(min-width: 1024px) 500px, 110vw"
                priority
                fill
                className={styles.homeHeroPortraitImage}
              />
            </div>
            {nextFree ? (
              <div className={styles.homeHeroBadge} data-scheme="sand">
                <RoundBadge
                  label={content.nextFreeLabel}
                  value={nextFree.day}
                  detail={nextFree.detail}
                />
              </div>
            ) : null}
          </div>

          <div className={styles.homeHeroSide} data-reveal="rise">
            <Eyebrow>{content.sideEyebrow}</Eyebrow>
            <p className={styles.homeHeroSideTitle}>{content.sideTitle}</p>
            <p className={styles.homeHeroTrust}>{content.trust}</p>
            <div className={styles.homeHeroActions}>
              <Button href="/book" size="lg">
                {labels.book}
              </Button>
              <Button
                href={phoneHref}
                variant="secondary"
                size="lg"
                icon={<Icon icon={Phone} size="sm" />}
              >
                {labels.call}
              </Button>
            </div>
          </div>
        </div>
      </Container>
      <SmileLine variant="edge" className={styles.homeHeroEdge} />
    </section>
  );
}
