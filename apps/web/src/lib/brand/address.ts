import { brand, type Locale } from "@/brand.config";

/** The clinic's address with the district and city in the visitor's language. */
export function localAddress(locale: Locale) {
  const { names, ...address } = brand.address;
  return { ...address, ...names[locale] };
}
