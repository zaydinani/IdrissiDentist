import { serializeJsonLd, type JsonLd as JsonLdData } from "@/lib/seo/jsonld";

export interface JsonLdProps {
  data: JsonLdData | JsonLdData[];
}

/** Structured data for search engines. Content comes from typed builders and is escaped. */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      // Safe: serializeJsonLd escapes "<", so the payload cannot break out of the script.
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
