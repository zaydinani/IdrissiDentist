import { z } from "zod";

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
    }),
  }),
});
export type SiteContent = z.infer<typeof contentSchema>;
