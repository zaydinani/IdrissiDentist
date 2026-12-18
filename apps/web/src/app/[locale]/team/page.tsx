import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { getRepository } from "@/lib/data";
import { bookHref } from "@/lib/data/page-data";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatWorkDays, shortName } from "@/lib/utils/people";
import { Section } from "@/components/layout/Section/Section";
import { CtaBand } from "@/components/sections/CtaBand/CtaBand";
import { DentistProfile } from "@/components/sections/DentistProfile/DentistProfile";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { PanelCard } from "@/components/sections/PanelCard/PanelCard";
import { TeamStrip } from "@/components/sections/TeamStrip/TeamStrip";
import { Button } from "@/components/ui/Button/Button";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Heading } from "@/components/ui/Heading/Heading";
import { NumberedList } from "@/components/ui/NumberedList/NumberedList";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[locale]/team">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "/team", ...getContent(locale).team.meta });
}

export default async function TeamPage({ params }: PageProps<"/[locale]/team">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { team: t, home } = getContent(locale);
  const [tNav, people] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getRepository().getTeam(locale),
  ]);
  const spoken = (codes: string[]) => codes.map((c) => home.team.spoken[c] ?? c).join(", ");
  const dentists = people.filter((p) => p.bookable);
  const desk = people.filter((p) => !p.bookable);

  return (
    <>
      <PageHero
        locale={locale}
        breadcrumbs={[{ label: tNav("home"), href: "/" }, { label: tNav("team") }]}
        headline={t.headline}
        size="display"
        aside={<p className={styles.teamIntro}>{t.intro}</p>}
      />

      <Section spacing="none" className={styles.teamStripSection}>
        <TeamStrip
          people={people.map((p) => ({
            id: p.id,
            name: p.name,
            role: p.role.split(" · ")[0] ?? p.role,
            photo: p.photo,
            ...(t.profiles[p.id] ? { href: `#${p.id}` } : {}),
          }))}
        />
        <SmileLine variant="divider" draw className={styles.teamDivider} />
      </Section>

      {dentists.map((p, i) => {
        const profile = t.profiles[p.id];
        if (!profile) return null;
        return (
          <DentistProfile
            key={p.id}
            id={p.id}
            tone={i % 2 === 1 ? "ink" : "page"}
            eyebrow={profile.eyebrow}
            name={p.name}
            quote={profile.quote}
            bio={profile.bio}
            facts={[
              { label: t.labels.speaks, value: spoken(p.languages) },
              {
                label: t.labels.atClinic,
                value: formatWorkDays(p.workDays, locale, " & ", "long"),
              },
              { label: t.labels.trainedAt, value: profile.trainedAt },
            ]}
            book={{
              href: bookHref({ dentist: p.id }),
              label: `${t.labels.bookWith} ${shortName(p.name)}`,
            }}
            photo={profile.photo}
          />
        );
      })}

      <Section spacing="lg" labelledBy="desk-title">
        <div className={styles.teamDesk}>
          <div className={styles.teamDeskHead}>
            <Heading id="desk-title" level={2} size="h1" headline={t.desk.headline} />
            <p className={styles.teamDeskIntro}>{t.desk.intro}</p>
          </div>
          <div className={styles.teamDeskGrid}>
            {desk.map((p, i) => (
              <PanelCard
                key={p.id}
                layout="side"
                tone={i % 2 === 0 ? "surface" : "sage"}
                level={3}
                eyebrow={p.role}
                title={p.name}
                text={t.desk.bios[p.id] ?? p.bio}
                photo={p.photo}
              >
                <p className={styles.teamDeskLanguages}>
                  {p.languages.map((c) => home.team.spoken[c] ?? c).join(" · ")}
                </p>
              </PanelCard>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="surface" spacing="lg" labelledBy="together-title">
        <div className={styles.teamTogether}>
          <div className={styles.teamTogetherHead}>
            <Eyebrow tone="muted">{t.together.eyebrow}</Eyebrow>
            <Heading
              id="together-title"
              level={2}
              size="h2"
              headline={t.together.headline}
              className={styles.teamTogetherTitle}
            />
          </div>
          <NumberedList items={t.together.items} variant="rows" numbering="padded" />
        </div>
      </Section>

      <CtaBand id="team-cta" headline={t.cta.headline} text={t.cta.text}>
        {dentists.map((p) => (
          <Button key={p.id} href={bookHref({ dentist: p.id })}>
            {shortName(p.name)}
          </Button>
        ))}
        <Button href={bookHref({ dentist: "any" })} variant="secondary">
          {t.cta.firstAvailable}
        </Button>
      </CtaBand>
    </>
  );
}
