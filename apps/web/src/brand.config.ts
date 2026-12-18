// Relative on purpose: next.config.ts loads this file and does not resolve "@/".
import type { Brand } from "./lib/brand/schema";

/**
 * One file a buyer edits to make the template theirs: identity, contact and switches.
 * Hours, practitioners and treatments live in the data layer because the dashboard edits them.
 */
export type { Brand };
export type Locale = Brand["locales"][number];

export const brand: Brand = {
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
};
