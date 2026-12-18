import { cache } from "react";
import type { Locale } from "@/brand.config";
import en from "@/content/en";
import fr from "@/content/fr";
import ar from "@/content/ar";
import { contentSchema, type SiteContent } from "./content-schema";

const sources: Record<Locale, unknown> = { en, fr, ar };

/** Typed, validated page copy for a locale. Throws at build if a locale doesn't match the schema. */
export const getContent = cache((locale: Locale): SiteContent => {
  const parsed = contentSchema.safeParse(sources[locale]);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`content/${locale} is invalid: ${issues}`);
  }
  return parsed.data;
});
