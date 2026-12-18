import type { SiteContent } from "@/lib/data/content-schema";

const content: SiteContent = {
  meta: { locale: "en", needsTranslation: false },
  site: {
    title: "Cabinet Dentaire Dr. Idrissi · Tangier",
    description:
      "A small dental clinic in central Tangier. Check-ups, children's care, braces and emergencies, explained before anything starts. Book online.",
  },
  home: {
    title: "Dentist in central Tangier · Dr. Idrissi",
    description:
      "Check-ups, children's care, braces and emergencies in central Tangier. We explain options and cost before anything starts. Book a visit online.",
    hero: {
      eyebrow: "Dental clinic · Tangier · since 2019",
      headline: { before: "A calm visit, ", accent: "explained", after: " from the start." },
      intro:
        "Check-ups, children's care, braces and emergencies in a small clinic where nothing starts until you understand it.",
    },
  },
};

export default content;
