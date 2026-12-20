import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { bookHref } from "@/lib/data/page-data";
import { Link } from "@/lib/i18n/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { telHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./page.module.scss";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/thank-you">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({
    locale,
    path: "/thank-you",
    ...getContent(locale).thankYou.meta,
    noindex: true,
  });
}

/** Reached only after the contact form; never linked from navigation. */
export default async function ThankYouPage({ params }: PageProps<"/[locale]/thank-you">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { thankYou: t } = getContent(locale);
  const links = [
    { href: "/faq", label: t.links.faq },
    { href: "/first-visit", label: t.links.firstVisit },
    { href: "/clinic", label: t.links.findUs },
  ];

  return (
    <Section spacing="lg" className={styles.thanks}>
      <div className={styles.thanksGrid}>
        <div className={styles.thanksMain}>
          <SmileLine variant="inline" draw className={styles.thanksSmile} />
          <p className={styles.thanksEyebrow}>{t.eyebrow}</p>
          <Heading level={1} size="displayXl" headline={t.headline} reveal />
          <p className={styles.thanksText}>{t.text}</p>
          <div className={styles.thanksActions}>
            <Button href="/" variant="strong">
              {t.home}
            </Button>
            <Button href={bookHref()} variant="secondary">
              {t.book}
            </Button>
          </div>
        </div>
        <nav className={styles.thanksCard} aria-labelledby="thanks-wait" data-reveal="settle">
          <p id="thanks-wait" className={styles.thanksCardTitle}>
            {t.whileYouWait}
          </p>
          <ul role="list" className={styles.thanksLinks}>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={styles.thanksLink}>
                  {l.label}
                  <Icon icon={ArrowRight} size="sm" flipInRtl className={styles.thanksArrow} />
                </Link>
              </li>
            ))}
          </ul>
          <p className={styles.thanksPain}>
            {t.pain}{" "}
            <a href={telHref(brand.contact.phone)} className={styles.thanksPainLink}>
              {t.callUs}
              <Icon icon={ArrowRight} size="sm" flipInRtl />
            </a>
          </p>
        </nav>
      </div>
    </Section>
  );
}
