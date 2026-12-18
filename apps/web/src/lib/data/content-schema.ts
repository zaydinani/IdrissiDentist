import { z } from "zod";
import { mediaSchema } from "./schemas/common";

/**
 * Shape of page copy in content/<locale>. Every locale must match it exactly; the
 * loader parses at build time, so a missing field fails the build, not the visitor.
 * Grows page by page (home in step 5, then the other pages).
 */
export const headlineSchema = z.object({
  /** Text before the italic clay word. */
  before: z.string(),
  /** The one italic clay word (or short phrase). */
  accent: z.string(),
  after: z.string(),
});
export type Headline = z.infer<typeof headlineSchema>;

export const contentSchema = z.object({
  meta: z.object({
    locale: z.enum(["en", "fr", "ar"]),
    /** True while this locale is a copy of EN waiting for a native translation. */
    needsTranslation: z.boolean(),
  }),
  site: z.object({
    title: z.string().max(60),
    description: z.string().max(155),
  }),
  home: z.object({
    title: z.string().max(60),
    description: z.string().max(155),
    hero: z.object({
      eyebrow: z.string(),
      headline: headlineSchema,
      intro: z.string(),
      /** Huge soft word behind the hero (decorative). */
      watermark: z.string(),
      nextFreeLabel: z.string(),
      sideEyebrow: z.string(),
      sideTitle: z.string(),
      trust: z.string(),
    }),
    about: z.object({
      eyebrow: z.string(),
      /** Statement with two small decorative shapes: after "lead" and after "accent" + "afterAccent". */
      lead: z.string(),
      middle: z.string(),
      accent: z.string(),
      afterAccent: z.string(),
      end: z.string(),
      stats: z.object({
        since: z.string(),
        dentists: z.string(),
        languages: z.string(),
        firstVisit: z.string(),
        minutesUnit: z.string(),
      }),
    }),
    care: z.object({
      headingLines: z.array(z.string()).min(1),
      lead: z.string(),
      allLink: z.string(),
      checkUps: z.object({
        label: z.string(),
        title: z.string(),
        text: z.string(),
        photo: mediaSchema,
      }),
      fillings: z.object({ label: z.string(), figure: z.string(), text: z.string() }),
      orthodontics: z.object({
        label: z.string(),
        title: z.string(),
        text: z.string(),
        photo: mediaSchema,
      }),
      crowns: z.object({ label: z.string(), titleLines: z.array(z.string()), text: z.string() }),
      children: z.object({ label: z.string(), titleLines: z.array(z.string()), text: z.string() }),
      emergencies: z.object({ titleLines: z.array(z.string()), text: z.string() }),
    }),
    firstVisit: z.object({
      headline: headlineSchema,
      intro: z.string(),
      ticks: z.array(z.string()),
      timeBarLabel: z.string(),
      steps: z
        .array(z.object({ title: z.string(), minutes: z.string(), text: z.string() }))
        .length(3),
      cta: z.string(),
      nervous: z.string(),
    }),
    beforeAfter: z.object({
      eyebrow: z.string(),
      headline: headlineSchema,
      intro: z.string(),
      before: z.string(),
      after: z.string(),
      handle: z.string(),
      withConsent: z.string(),
    }),
    team: z.object({
      headline: headlineSchema,
      cta: z.string(),
      listLabel: z.string(),
      languagesLabel: z.string(),
      daysLabel: z.string(),
      bookWith: z.string(),
      spoken: z.record(z.string(), z.string()),
    }),
    testimonials: z.object({ headline: headlineSchema }),
    plans: z.object({
      headline: headlineSchema,
      insuranceTitle: z.string(),
      insuranceText: z.string(),
      points: z.array(z.string()),
      durationsCaption: z.string(),
      columns: z.tuple([z.string(), z.string(), z.string()]),
      rows: z.array(z.object({ label: z.string(), visit: z.string(), visits: z.string() })),
      note: z.string(),
    }),
    visit: z.object({
      eyebrow: z.string(),
      floor: z.string(),
      today: z.string(),
      sundayNote: z.string(),
      access: z.string(),
      directions: z.string(),
      photo: mediaSchema,
    }),
    booking: z.object({
      eyebrow: z.string(),
      live: z.string(),
      headline: headlineSchema,
      reasonLabel: z.string(),
      reasons: z.array(
        z.object({
          id: z.enum([
            "check-ups",
            "fillings",
            "children",
            "orthodontics",
            "crowns-implants",
            "emergencies",
          ]),
          label: z.string(),
        }),
      ),
      nextLabel: z.string(),
      none: z.string(),
      urgentTitle: z.string(),
      urgentText: z.string(),
      callPrefix: z.string(),
      ctaPrefix: z.string(),
      ctaFallback: z.string(),
      note: z.string(),
      calendarLink: z.string(),
    }),
    faq: z.object({
      headline: headlineSchema,
      intro: z.string(),
      allLink: z.string(),
      items: z.array(z.object({ id: z.string(), question: z.string(), answer: z.string() })),
    }),
  }),
});
export type SiteContent = z.infer<typeof contentSchema>;
export type HomeContent = SiteContent["home"];
