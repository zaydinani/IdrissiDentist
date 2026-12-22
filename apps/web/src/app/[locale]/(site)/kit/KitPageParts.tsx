import { getTranslations } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { getContent } from "@/lib/data/content";
import { getRepository } from "@/lib/data";
import { bookHref, buildHoursRows, getNextTimes } from "@/lib/data/page-data";
import { intlLocale } from "@/lib/i18n/routing";
import { addDays, toClinicDate } from "@/lib/utils/dates";
import { shortName } from "@/lib/utils/people";
import { telHref, whatsappHref } from "@/lib/utils/phone";
import { Section } from "@/components/layout/Section/Section";
import { CallCard } from "@/components/sections/CallCard/CallCard";
import { CareLinkCards } from "@/components/sections/CareLinkCards/CareLinkCards";
import { CtaBand } from "@/components/sections/CtaBand/CtaBand";
import { DentistProfile } from "@/components/sections/DentistProfile/DentistProfile";
import { PanelCard } from "@/components/sections/PanelCard/PanelCard";
import { PhotoMosaic } from "@/components/sections/PhotoMosaic/PhotoMosaic";
import { TeamStrip } from "@/components/sections/TeamStrip/TeamStrip";
import { FaqList } from "@/components/sections/FaqList/FaqList";
import { HoursTable } from "@/components/sections/HoursTable/HoursTable";
import { InfoColumns } from "@/components/sections/InfoColumns/InfoColumns";
import { MapBlock } from "@/components/sections/MapBlock/MapBlock";
import { NextTimesBand } from "@/components/sections/NextTimesBand/NextTimesBand";
import { PageHero } from "@/components/sections/PageHero/PageHero";
import { PersonCard } from "@/components/sections/PersonCard/PersonCard";
import { AlertBox } from "@/components/ui/AlertBox/AlertBox";
import { Button } from "@/components/ui/Button/Button";
import { CheckList } from "@/components/ui/CheckList/CheckList";
import { DateBadge } from "@/components/ui/DateBadge/DateBadge";
import { DurationTable } from "@/components/ui/DurationTable/DurationTable";
import { FactGrid } from "@/components/ui/FactGrid/FactGrid";
import { InfoRows } from "@/components/ui/InfoRows/InfoRows";
import { MinutesBadge } from "@/components/ui/MinutesBadge/MinutesBadge";
import { NumberedList } from "@/components/ui/NumberedList/NumberedList";
import { StatGrid } from "@/components/ui/StatGrid/StatGrid";
import { TemplateNotice } from "@/components/ui/TemplateNotice/TemplateNotice";
import { TimedSteps } from "@/components/ui/TimedSteps/TimedSteps";
import { Timeline } from "@/components/ui/Timeline/Timeline";
import { KitChipGroupDemo } from "./KitDemos";
import styles from "./page.module.scss";

/** The shared inner-page components, shown with real page copy and demo data. */
export async function KitPageParts({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  const t = await getTranslations({ locale, namespace: "kit" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const repo = getRepository();
  const [team, hours, times] = await Promise.all([
    repo.getTeam(locale),
    repo.getOpeningHours(),
    getNextTimes(repo, {
      serviceId: "check-ups",
      locale,
      label: (when) => tCommon("bookTime", { when }),
    }),
  ]);
  const checkUps = c.treatment.items["check-ups"];
  const call = { href: telHref(brand.contact.phone), label: tCommon("callClinic") };
  const whatsapp = { href: whatsappHref(brand.contact.whatsapp), label: tCommon("whatsapp") };
  const salma = team.find((p) => p.id === "salma-idrissi");
  const desk = team.filter((p) => !p.bookable);
  const soon = addDays(toClinicDate(new Date()), 3);

  return (
    <>
      <Section spacing="sm" bleed>
        <h2 className={styles.kitSectionTitleInset}>{t("sections.pageHero")}</h2>
        <PageHero
          locale={locale}
          breadcrumbs={[{ label: c.care.headline.before, href: "/care" }, { label: checkUps.name }]}
          eyebrow={checkUps.categoryLabel}
          headline={checkUps.headline}
          size="display"
          aside={<p>{c.care.sideText}</p>}
        >
          <p>{checkUps.intro}</p>
        </PageHero>
      </Section>

      <Section spacing="sm">
        <div className={styles.kitStack}>
          <h2 className={styles.kitSectionTitle}>{t("sections.pageLists")}</h2>
          <TimedSteps items={checkUps.steps.items} total={checkUps.steps.total} />
          <div className={styles.kitGrid}>
            <NumberedList items={c.care.promise.items} variant="rows" numbering="roman" />
            <NumberedList
              items={(c.emergencies.picker.scenarios[0]?.steps ?? []).map((text) => ({ text }))}
              variant="steps"
              numbering="plain"
            />
          </div>
          <NumberedList items={c.team.together.items} variant="columns" />
          <Timeline items={c.firstVisit.timeline.items} />
          <div className={styles.kitGrid}>
            <CheckList items={c.firstVisit.leaveWith.items} />
            <CheckList items={c.book.reassurance} variant="rows" />
          </div>
        </div>
      </Section>

      <Section spacing="sm">
        <div className={styles.kitStack}>
          <h2 className={styles.kitSectionTitle}>{t("sections.pageBlocks")}</h2>
          <StatGrid
            items={c.clinic.inside.items.map((i) => ({
              value: i.value,
              title: i.title,
              caption: i.text,
              accent: i.accent ?? false,
            }))}
          />
          <FactGrid items={c.legal.booking.cards} />
          <FactGrid items={c.privacy.cards} columns={3} italicTitles />
          <FactGrid items={c.firstVisit.bring.items} tone="split" />
          <div className={styles.kitRow}>
            <DateBadge date={soon} locale={intlLocale[locale]} />
            <KitChipGroupDemo
              label={c.care.filterLabel}
              options={[
                { value: "all", label: c.care.all },
                ...Object.entries(c.care.filters).map(([value, label]) => ({ value, label })),
              ]}
            />
          </div>
          <div className={styles.kitGrid}>
            <CallCard
              eyebrow={c.contact.pain.eyebrow}
              title={c.contact.pain.title}
              text={c.contact.pain.text}
              call={call}
              whatsapp={whatsapp}
            />
            <CallCard
              tone="clay"
              title={c.emergencies.picker.then.title}
              text={c.emergencies.picker.then.text}
              call={call}
            />
          </div>
          <AlertBox lead={c.emergencies.redFlag.lead}>{c.emergencies.redFlag.text}</AlertBox>
          <div className={styles.kitGrid}>
            {salma ? (
              <PanelCard
                eyebrow={c.treatment.whoDoesIt}
                title={salma.name}
                text={salma.role}
                photo={salma.photo}
                link={{ href: "/team", label: c.treatment.meetTeam }}
              />
            ) : null}
            <DurationTable
              caption={c.treatment.durationsCaption}
              columns={c.treatment.durationColumns}
              rows={c.treatment.items.fillings.durations}
            />
          </div>
          <CareLinkCards
            items={checkUps.oftenNext.map((slug) => ({
              href: `/care/${slug}`,
              eyebrow: c.care.filters[c.treatment.items[slug].category],
              name: c.treatment.items[slug].name,
            }))}
          />
        </div>
      </Section>

      <Section spacing="sm">
        <div className={styles.kitStack}>
          <h2 className={styles.kitSectionTitle}>{t("sections.people")}</h2>
          {salma ? (
            <PersonCard
              name={salma.name}
              role={salma.role}
              photo={salma.photo}
              size="sm"
              horizontal
            >
              <p className={styles.kitBody}>{salma.bio}</p>
            </PersonCard>
          ) : null}
          <TeamStrip
            people={team.map((p) => ({ id: p.id, name: p.name, role: p.role, photo: p.photo }))}
          />
          <div className={styles.kitGrid}>
            {desk.map((p, i) => (
              <PanelCard
                key={p.id}
                layout="side"
                tone={i % 2 === 0 ? "surface" : "sage"}
                level={3}
                eyebrow={p.role}
                title={p.name}
                text={c.team.desk.bios[p.id] ?? p.bio}
                photo={p.photo}
              />
            ))}
          </div>
          <div className={styles.kitGrid}>
            <MinutesBadge value={c.firstVisit.badge.value} label={c.firstVisit.badge.label} />
            <InfoRows rows={c.clinic.gettingHere.rows} />
          </div>
        </div>
      </Section>

      {salma ? (
        <DentistProfile
          id="kit-profile"
          eyebrow={c.team.profiles[salma.id]?.eyebrow ?? salma.role}
          name={salma.name}
          quote={c.team.profiles[salma.id]?.quote ?? ""}
          bio={c.team.profiles[salma.id]?.bio ?? salma.bio}
          facts={[
            { label: c.team.labels.trainedAt, value: c.team.profiles[salma.id]?.trainedAt ?? "" },
          ]}
          book={{
            href: bookHref({ dentist: salma.id }),
            label: `${c.team.labels.bookWith} ${shortName(salma.name)}`,
          }}
          photo={salma.photo}
          tone="ink"
        />
      ) : null}

      <Section spacing="sm">
        <PhotoMosaic
          photos={[
            c.clinic.photos[0]!,
            c.clinic.photos[1]!,
            c.clinic.photos[2]!,
            c.clinic.photos[3]!,
          ]}
        />
      </Section>

      <Section spacing="sm">
        <div className={styles.kitStack}>
          <h2 className={styles.kitSectionTitle}>{t("sections.hours")}</h2>
          <div className={styles.kitGrid}>
            <HoursTable
              rows={buildHoursRows(hours, locale, c.home.visit.sundayNote)}
              todayLabel={tCommon("today")}
              variant="table"
            />
            <MapBlock
              map={c.clinic.gettingHere.map}
              credit={tCommon("mapCredit")}
              open={{ href: brand.address.mapUrl, label: c.clinic.gettingHere.openMap }}
              whatsapp={{ href: whatsapp.href, label: c.clinic.gettingHere.sendAddress }}
            />
          </div>
        </div>
      </Section>

      <Section spacing="sm">
        <div className={styles.kitStack}>
          <h2 className={styles.kitSectionTitle}>{t("sections.faqList")}</h2>
          <FaqList
            idPrefix="kit-"
            items={c.faq.groups
              .slice(0, 2)
              .flatMap((g) => g.items.map((i) => ({ ...i, category: g.label })))}
          />
          <h2 className={styles.kitSectionTitle}>{t("sections.legal")}</h2>
          <TemplateNotice label={c.legal.notice.label}>{c.legal.notice.text}</TemplateNotice>
        </div>
      </Section>

      <h2 className={styles.kitSectionTitleInset}>{t("sections.pageBands")}</h2>
      <InfoColumns items={checkUps.answers} />
      <NextTimesBand
        id="kit-next-times"
        headline={checkUps.band.headline}
        text={checkUps.band.text}
        times={times}
        calendar={{ href: bookHref({ treatment: "check-ups" }), label: c.treatment.fullCalendar }}
        empty={c.treatment.noTimes}
      />
      <CtaBand id="kit-cta-ink" tone="ink" headline={c.care.cta.headline} text={c.care.cta.text}>
        <Button href={bookHref({ treatment: "check-ups" })}>{c.care.cta.book}</Button>
        <Button href="/contact" variant="secondary">
          {c.care.cta.ask}
        </Button>
      </CtaBand>
      <CtaBand
        id="kit-cta-clay"
        layout="split"
        headline={c.team.cta.headline}
        text={c.team.cta.text}
      >
        <Button href={bookHref({ dentist: "salma-idrissi" })} variant="secondary">
          {shortName(salma?.name ?? "")}
        </Button>
      </CtaBand>
    </>
  );
}
