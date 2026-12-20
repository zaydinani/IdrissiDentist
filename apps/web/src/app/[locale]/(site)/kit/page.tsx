import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, Phone } from "lucide-react";
import { env } from "@/env";
import { brand, type Locale } from "@/brand.config";
import { telHref } from "@/lib/utils/phone";
import { getRepository } from "@/lib/data";
import { Section } from "@/components/layout/Section/Section";
import { ThemeToggle } from "@/components/layout/ThemeToggle/ThemeToggle";
import { Accordion } from "@/components/ui/Accordion/Accordion";
import { Arch } from "@/components/ui/Arch/Arch";
import { Badge } from "@/components/ui/Badge/Badge";
import { BeforeAfter } from "@/components/ui/BeforeAfter/BeforeAfter";
import { Button } from "@/components/ui/Button/Button";
import { Card } from "@/components/ui/Card/Card";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import { Media } from "@/components/ui/Media/Media";
import { Monogram } from "@/components/ui/Monogram/Monogram";
import { Reveal } from "@/components/ui/Reveal/Reveal";
import { RoundBadge } from "@/components/ui/RoundBadge/RoundBadge";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { Stat } from "@/components/ui/Stat/Stat";
import { StatusPill } from "@/components/ui/StatusPill/StatusPill";
import { TextLink } from "@/components/ui/TextLink/TextLink";
import { TimeBar } from "@/components/ui/TimeBar/TimeBar";
import { Wordmark } from "@/components/ui/Wordmark/Wordmark";
import { KitFormDemo, KitToastDemo } from "./KitDemos";
import { KitBookingParts } from "./KitBookingParts";
import { KitAdminParts } from "./KitAdminParts";
import { KitPageParts } from "./KitPageParts";
import { KitMotionControls } from "./KitMotion";
import { StatGrid } from "@/components/ui/StatGrid/StatGrid";
import { DateBadge } from "@/components/ui/DateBadge/DateBadge";
import styles from "./page.module.scss";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const SWATCHES = [
  "page",
  "surface",
  "surfaceSoft",
  "text",
  "textMuted",
  "border",
  "accent",
  "accentHover",
  "onAccent",
  "sageDeep",
] as const;

const STATUSES = [
  "pending",
  "confirmed",
  "active",
  "completed",
  "cancelled",
  "no_show",
  "free",
  "full",
  "closed",
] as const;

export default async function KitPage({ params }: PageProps<"/[locale]/kit">) {
  const { locale } = (await params) as { locale: Locale };
  if (env.NODE_ENV === "production" && !env.ENABLE_KIT) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "kit" });
  const tStatus = await getTranslations({ locale, namespace: "status" });
  const tTheme = await getTranslations({ locale, namespace: "theme" });
  const repo = getRepository();
  const [team, cases] = await Promise.all([repo.getTeam(locale), repo.getBeforeAfter(locale)]);
  const firstPerson = team[0];
  const firstCase = cases[0];

  return (
    <>
      <Section spacing="sm">
        <div className={styles.kitHeader}>
          <div>
            <Wordmark />
            <h1 className={styles.kitTitle}>{t("title")}</h1>
            <p className={styles.kitIntro}>{t("intro")}</p>
          </div>
          <ThemeToggle labels={{ toLight: tTheme("toLight"), toDark: tTheme("toDark") }} />
        </div>
      </Section>

      <Section spacing="sm">
        <div id="kit-motion" className={styles.kitStack}>
          <h2 className={styles.kitSectionTitle}>{t("sections.motion")}</h2>
          <KitMotionControls
            targetId="kit-motion"
            labels={{
              reduce: t("motion.reduce"),
              reduceHint: t("motion.reduceHint"),
              replay: t("motion.replay"),
            }}
          />
          <p className={styles.kitBody}>{t("motion.arches")}</p>
          <div className={styles.kitGrid}>
            {team.slice(0, 4).map((person) => (
              <Arch key={person.id} ratio="3:4" tone="sand">
                <Media media={person.photo} sizes="(min-width: 1024px) 20vw, 45vw" fill />
              </Arch>
            ))}
          </div>
          <div className={styles.kitRow}>
            <DateBadge date="2027-01-12" locale={locale} />
            <DateBadge date="2027-01-14" locale={locale} />
            <DateBadge date="2027-01-19" locale={locale} />
          </div>
          <p className={styles.kitBody}>{t("motion.edges")}</p>
          <Heading level={2} headline={t.raw("demo.headline")} smile />
          <SmileLine variant="divider" draw />
          <SmileLine variant="edge" breathe />
          <p className={styles.kitBody}>{t("motion.numbers")}</p>
          <StatGrid
            items={[
              { value: "2019", caption: t("demo.statSince") },
              { value: "2", caption: t("demo.statDentists") },
              { value: "30", unit: t("demo.statUnit"), caption: t("demo.statFirstVisit") },
            ]}
          />
          <p className={styles.kitBody}>{t("motion.loops")}</p>
          <div className={styles.kitRow}>
            <RoundBadge
              label={t("demo.nextFree")}
              value={t("demo.nextFreeValue")}
              detail={t("demo.nextFreeDetail")}
            />
            <Button href="/book" icon={<ArrowRight />} iconPosition="end">
              {t("demo.primary")}
            </Button>
          </div>
        </div>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.tokens")}</h2>
        <ul className={styles.kitSwatches} role="list">
          {SWATCHES.map((name) => (
            <li key={name} className={styles.kitSwatch}>
              <span
                className={styles.kitSwatchChip}
                style={{ backgroundColor: `var(--color-${name})` }}
              />
              <code>{name}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.type")}</h2>
        <div className={styles.kitStack}>
          <Heading level={2} size="displayXl" headline={t.raw("demo.displayHeadline")} />
          <Heading level={2} headline={t.raw("demo.headline")} smile />
          <Heading level={3} size="h3">
            {t("demo.cardTitle")}
          </Heading>
          <Eyebrow>{t("demo.badgeNo")}</Eyebrow>
          <p className={styles.kitBody}>{t("demo.cardBody")}</p>
        </div>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.buttons")}</h2>
        <div className={styles.kitRow}>
          <Button href="/book">{t("demo.primary")}</Button>
          <Button
            variant="secondary"
            href={telHref(brand.contact.phone)}
            icon={<Icon icon={Phone} size="sm" />}
          >
            {t("demo.secondary")}
          </Button>
          <Button variant="ghost">{t("demo.ghost")}</Button>
          <Button
            variant="quiet"
            icon={<Icon icon={ArrowRight} size="sm" flipInRtl />}
            iconPosition="end"
          >
            {t("demo.quiet")}
          </Button>
          <Button size="lg">{t("demo.primary")}</Button>
          <Button loading>{t("demo.loading")}</Button>
          <Button disabled>{t("demo.disabled")}</Button>
        </div>
        <h2 className={styles.kitSectionTitle}>{t("sections.links")}</h2>
        <p className={styles.kitBody}>
          <TextLink href="/first-visit">{t("demo.link")}</TextLink>
        </p>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.badges")}</h2>
        <div className={styles.kitRow}>
          <Badge tone="sage">{t("demo.badgeOpen")}</Badge>
          <Badge tone="accent">{t("demo.badgeNo")}</Badge>
          <Badge>{t("demo.before")}</Badge>
        </div>
        <h2 className={styles.kitSectionTitle}>{t("sections.status")}</h2>
        <div className={styles.kitRow}>
          {STATUSES.map((s) => (
            <StatusPill key={s} status={s} label={tStatus(s)} />
          ))}
        </div>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.cards")}</h2>
        <div className={styles.kitGrid}>
          {(["surface", "soft", "clay", "sage", "sand", "ink"] as const).map((tone) => (
            <Card key={tone} tone={tone}>
              <Eyebrow tone="muted">{tone}</Eyebrow>
              <Heading level={3} size="h4">
                {t("demo.cardTitle")}
              </Heading>
              <p className={styles.kitBody}>{t("demo.cardBody")}</p>
              <Button variant="quiet">{t("demo.quiet")}</Button>
            </Card>
          ))}
        </div>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.motif")}</h2>
        <div className={styles.kitStack}>
          <SmileLine variant="divider" draw />
          <SmileLine variant="divider" mirrored />
          <div className={styles.kitRow}>
            <Monogram />
            <Monogram size="sm" />
            <Wordmark size="sm" />
          </div>
          <SmileLine variant="art" />
        </div>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.frames")}</h2>
        <div className={styles.kitGrid}>
          {firstPerson ? (
            <Reveal effect="settle">
              <Arch ratio="3:4">
                <Media media={firstPerson.photo} sizes="(min-width: 1024px) 25vw, 80vw" fill />
              </Arch>
            </Reveal>
          ) : null}
          <Arch ratio="4:5" tone="sage" />
          <Arch ratio="1:1" tone="clay" bottom="lg" />
          <div className={styles.kitCenter}>
            <RoundBadge
              label={t("demo.nextFree")}
              value={t("demo.nextFreeValue")}
              detail={t("demo.nextFreeDetail")}
            />
          </div>
        </div>
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.numbers")}</h2>
        <div className={styles.kitGrid}>
          <Stat value="2019" caption={t("demo.statCaption")} />
          <Stat
            value={t("demo.statValue")}
            unit={t("demo.statUnit")}
            caption={t("demo.statCaption")}
          />
        </div>
        <TimeBar ticks={t.raw("demo.ticks")} label={t("demo.timeLabel")} />
      </Section>

      {firstCase ? (
        <Section spacing="sm">
          <h2 className={styles.kitSectionTitle}>{t("sections.slider")}</h2>
          <div className={styles.kitSlider}>
            <BeforeAfter
              before={firstCase.before}
              after={firstCase.after}
              labels={{
                before: t("demo.before"),
                after: t("demo.after"),
                handle: t("demo.handle"),
              }}
            />
          </div>
        </Section>
      ) : null}

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.accordion")}</h2>
        <Accordion
          name="kit-faq"
          openFirst
          items={[
            { id: "q1", question: t("demo.q1"), answer: <p>{t("demo.a1")}</p> },
            { id: "q2", question: t("demo.q2"), answer: <p>{t("demo.a2")}</p> },
          ]}
        />
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.forms")}</h2>
        <KitFormDemo
          labels={{
            name: t("demo.nameLabel"),
            nameHint: t("demo.nameHint"),
            phone: t("demo.phoneLabel"),
            phoneError: t("demo.phoneError"),
            email: t("demo.emailLabel"),
            note: t("demo.noteLabel"),
            noteHint: t("demo.noteHint"),
            reason: t("demo.reasonLabel"),
            child: t("demo.childToggle"),
            consent: t("demo.consent"),
            chips: [t("demo.chipA"), t("demo.chipB"), t("demo.chipC")],
            fullChip: t("demo.chipFull"),
          }}
        />
      </Section>

      <Section spacing="sm">
        <h2 className={styles.kitSectionTitle}>{t("sections.feedback")}</h2>
        <div className={styles.kitGrid}>
          <div>
            <Skeleton shape="title" />
            <Skeleton count={3} />
          </div>
          <div className={styles.kitRow}>
            <Skeleton shape="pill" count={4} />
          </div>
          <Skeleton shape="block" />
        </div>
        <KitToastDemo
          labels={{
            success: t("demo.toastSuccess"),
            error: t("demo.toastError"),
            successText: t("demo.toastSuccessText"),
            errorText: t("demo.toastErrorText"),
          }}
        />
      </Section>

      <Section tone="ink" spacing="md">
        <Eyebrow>{t("sections.ink")}</Eyebrow>
        <Heading level={2} size="display" headline={t.raw("demo.inkHeadline")} />
        <p className={styles.kitBody}>{t("demo.inkBody")}</p>
        <div className={styles.kitRow}>
          <Button>{t("demo.primary")}</Button>
          <Button variant="secondary">{t("demo.secondary")}</Button>
          <Badge tone="onDark">{t("demo.badgeOpen")}</Badge>
        </div>
        <TimeBar ticks={t.raw("demo.ticks")} label={t("demo.timeLabel")} />
        <SmileLine variant="edge" />
      </Section>

      <KitPageParts locale={locale} />
      <KitBookingParts locale={locale} />
      <KitAdminParts locale={locale} />
    </>
  );
}
