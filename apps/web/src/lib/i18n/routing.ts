import { defineRouting } from "next-intl/routing";
import { brand, type Locale } from "@/brand.config";

export const routing = defineRouting({
  locales: brand.locales,
  defaultLocale: brand.defaultLocale,
  localePrefix: "always",
});

export const rtlLocales: readonly Locale[] = ["ar"];

export function directionOf(locale: Locale): "rtl" | "ltr" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}

/** Intl tag per locale. ar-MA keeps Latin digits, as is usual in Morocco. */
export const intlLocale: Record<Locale, string> = {
  en: "en-GB",
  fr: "fr-MA",
  ar: "ar-MA",
};

export function isLocale(value: string): value is Locale {
  return (routing.locales as readonly string[]).includes(value);
}
