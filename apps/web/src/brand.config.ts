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
    phone: "+212539942718",
    whatsapp: "+212661483025",
    email: "contact@cabinet-idrissi.ma",
  },
  address: {
    street: "Immeuble Al Andalous, 48 Boulevard Pasteur",
    floor: "1",
    district: "Central Tangier",
    city: "Tangier",
    postalCode: "90000",
    country: "MA",
    geo: { lat: 35.7799, lng: -5.8093 },
    mapUrl: "https://www.openstreetmap.org/?mlat=35.7799&mlon=-5.8093#map=17/35.7799/-5.8093",
    /** District and city as shown to visitors in each language. */
    names: {
      en: { district: "Central Tangier", city: "Tangier" },
      fr: { district: "Centre de Tanger", city: "Tanger" },
      ar: { district: "وسط طنجة", city: "طنجة" },
    },
  },
  openedYear: 2019,
  languagesSpoken: ["darija", "fr", "ar", "en", "es"],
  insurance: ["AMO/CNSS", "CNOPS", "mutuelles"],
  payment: { onSiteOnly: true, methods: ["cash", "card"] },
  booking: { windowWeeks: 8, cancelCutoffHours: 24, noteMaxLength: 300, firstAvailable: true },
  features: {
    showBeforeAfter: true,
    showTestimonials: true,
    introLoader: true,
    // The "template text, needs legal review" boxes on Legal and Privacy: on for a buyer
    // finishing the template, off for a demo that should read like a real clinic's site.
    showTemplateNotices: false,
  },
  social: { facebook: null, instagram: null },
  placeholder: false,
};
