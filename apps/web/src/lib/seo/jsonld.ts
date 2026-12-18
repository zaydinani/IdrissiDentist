import { brand, type Locale } from "@/brand.config";
import type { WeeklyHours } from "@/lib/data/schemas";
import { pageUrl } from "./metadata";

/**
 * JSON-LD builders. Built from typed data only; `serializeJsonLd` escapes "<" so a value
 * can never close the <script> element it is written into.
 */
export type JsonLd = Record<string, unknown>;

export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export interface CrumbInput {
  name: string;
  /** Path without the locale ("/care"). */
  path: string;
}

export function breadcrumbJsonLd(locale: Locale, crumbs: CrumbInput[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: pageUrl(locale, c.path),
    })),
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.question,
      acceptedAnswer: { "@type": "Answer", text: i.answer },
    })),
  };
}

const schemaDay = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** The clinic as a schema.org Dentist. No prices or ratings, by the ethics rules. */
export function dentistJsonLd(locale: Locale, hours: WeeklyHours, description: string): JsonLd {
  const a = brand.address;
  const openingHoursSpecification = schemaDay.flatMap((day, i) =>
    (hours[String(i) as keyof WeeklyHours] ?? []).map((r) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${day}`,
      opens: r.start,
      closes: r.end,
    })),
  );
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: brand.name,
    description,
    url: pageUrl(locale, "/"),
    telephone: brand.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: a.street,
      addressLocality: a.city,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: a.geo.lat, longitude: a.geo.lng },
    openingHoursSpecification,
    paymentAccepted: brand.payment.methods.join(", "),
    availableLanguage: brand.locales,
  };
}
