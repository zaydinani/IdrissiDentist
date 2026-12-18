import { z } from "zod";

/**
 * One file a buyer edits to make the template theirs: identity, contact and switches.
 * Hours, practitioners and treatments live in the data layer because the dashboard edits them.
 */
const brandSchema = z.object({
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
  }),
  social: z.object({
    facebook: z.string().nullable(),
    instagram: z.string().nullable(),
  }),
  /** True while contact details are template values; build:release fails until replaced. */
  placeholder: z.boolean(),
});

export type Brand = z.infer<typeof brandSchema>;
export type Locale = Brand["locales"][number];

export const brand: Brand = brandSchema.parse({
  name: "Cabinet Dentaire Dr. Idrissi",
  shortName: "Idrissi",
  tagline: "Cabinet dentaire",
  locales: ["en", "fr", "ar"],
  defaultLocale: "en",
  timeZone: "Africa/Casablanca",
  contact: {
    phone: "+212539000000",
    whatsapp: "+212600000000",
    email: "hello@[domain]",
  },
  address: {
    street: "[Street address]",
    floor: "1",
    district: "Central Tangier",
    city: "Tangier",
    postalCode: "90000",
    country: "MA",
    geo: { lat: 35.7673, lng: -5.7998 },
    mapUrl: "https://www.openstreetmap.org/?mlat=35.7673&mlon=-5.7998#map=17/35.7673/-5.7998",
  },
  openedYear: 2019,
  languagesSpoken: ["darija", "fr", "ar", "en", "es"],
  insurance: ["AMO/CNSS", "CNOPS", "mutuelles"],
  payment: { onSiteOnly: true, methods: ["cash", "card"] },
  booking: { windowWeeks: 8, cancelCutoffHours: 24, noteMaxLength: 300, firstAvailable: true },
  features: { showBeforeAfter: true, showTestimonials: true, introLoader: true },
  social: { facebook: null, instagram: null },
  placeholder: true,
});
