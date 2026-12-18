import type { Metadata } from "next";
import { brand, type Locale } from "@/brand.config";
import { env } from "@/env";

/** OG locale tags. ar_MA and fr_MA match the clinic's audience. */
const ogLocale: Record<Locale, string> = { en: "en_GB", fr: "fr_MA", ar: "ar_MA" };

/** Absolute URL of a page in one locale. `path` starts with "/" ("/" alone is home). */
export function pageUrl(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path;
  return new URL(`/${locale}${clean}`, env.NEXT_PUBLIC_SITE_URL).toString();
}

export interface PageMetadataInput {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  /** Private or one-person pages: booking confirmation, appointment, thank-you. */
  noindex?: boolean;
}

/**
 * Title, description, canonical, hreflang for every locale (+ x-default) and Open Graph.
 * Titles are used as-is (`absolute`): the copy already ends with the clinic name.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  noindex = false,
}: PageMetadataInput): Metadata {
  const languages: Record<string, string> = Object.fromEntries(
    brand.locales.map((l) => [l, pageUrl(l, path)]),
  );
  languages["x-default"] = pageUrl(brand.defaultLocale, path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: pageUrl(locale, path), languages },
    openGraph: {
      type: "website",
      siteName: brand.name,
      title,
      description,
      url: pageUrl(locale, path),
      locale: ogLocale[locale],
      alternateLocale: brand.locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
    },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
