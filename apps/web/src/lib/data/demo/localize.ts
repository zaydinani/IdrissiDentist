import type { Locale } from "@/brand.config";
import type { LocalizedText } from "../schemas";

/**
 * Marks seed text that still needs a native FR/AR version. scripts/check-i18n.mjs counts
 * calls to this helper and build:release fails while any remain.
 */
export function untranslated(en: string): LocalizedText {
  return { en, fr: en, ar: en };
}

export function pick(text: LocalizedText, locale: Locale): string {
  return text[locale];
}
