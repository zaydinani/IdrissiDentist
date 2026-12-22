import { z } from "zod";

/**
 * Rules for brand.config.ts. Kept apart from the config so the browser never downloads
 * zod just to read the clinic's name: the config is plain typed data, and this schema
 * runs on the server (root layout) and in tests.
 */
export const brandSchema = z.object({
  name: z.string().min(1),
  shortName: z.string().min(1),
  tagline: z.string(),
  locales: z.tuple([z.literal("en"), z.literal("fr"), z.literal("ar")]),
  defaultLocale: z.literal("en"),
  timeZone: z.literal("Africa/Casablanca"),
  contact: z.object({
    /** E.164, no spaces. Shown formatted by lib/utils/phone. */
    phone: z.string().regex(/^\+\d{8,15}$/),
    whatsapp: z.string().regex(/^\+\d{8,15}$/),
    email: z.string().min(3),
  }),
  address: z.object({
    street: z.string(),
    floor: z.string(),
    district: z.string(),
    city: z.string(),
    postalCode: z.string(),
    country: z.string().length(2),
    geo: z.object({ lat: z.number(), lng: z.number() }),
    mapUrl: z.string(),
    names: z.object({
      en: z.object({ district: z.string(), city: z.string() }),
      fr: z.object({ district: z.string(), city: z.string() }),
      ar: z.object({ district: z.string(), city: z.string() }),
    }),
  }),
  openedYear: z.number().int(),
  languagesSpoken: z.array(z.enum(["darija", "fr", "ar", "en", "es"])),
  insurance: z.array(z.string()),
  payment: z.object({
    onSiteOnly: z.literal(true),
    methods: z.array(z.enum(["cash", "card"])),
  }),
  booking: z.object({
    windowWeeks: z.number().int().min(1).max(26),
    cancelCutoffHours: z.number().int().min(1),
    noteMaxLength: z.number().int().max(500),
    firstAvailable: z.boolean(),
  }),
  features: z.object({
    showBeforeAfter: z.boolean(),
    showTestimonials: z.boolean(),
    introLoader: z.boolean(),
    showTemplateNotices: z.boolean(),
  }),
  social: z.object({
    facebook: z.string().nullable(),
    instagram: z.string().nullable(),
  }),
  /** True while contact details are template values; build:release fails until replaced. */
  placeholder: z.boolean(),
});

export type Brand = z.infer<typeof brandSchema>;

let checked = false;

/** Throws with a readable message when brand.config.ts breaks a rule. */
export function assertBrand(value: unknown): void {
  if (checked) return;
  brandSchema.parse(value);
  checked = true;
}
