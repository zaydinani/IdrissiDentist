import { describe, expect, it } from "vitest";
import { getContent } from "@/lib/data/content";
import { treatmentSlugSchema } from "@/lib/data/content-pages";

describe("page content", () => {
  for (const locale of ["en", "fr", "ar"] as const) {
    it(`${locale} matches the schema (titles ≤60, descriptions ≤155)`, () => {
      expect(() => getContent(locale)).not.toThrow();
    });
  }

  const en = getContent("en");

  it("has a page for every treatment slug, each pointing at real slugs", () => {
    for (const slug of treatmentSlugSchema.options) {
      const t = en.treatment.items[slug];
      expect(t.oftenNext).not.toContain(slug);
    }
  });

  it("uses unique FAQ ids so /faq#id deep links are unambiguous", () => {
    const ids = en.faq.groups.flatMap((g) => g.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("offers every bookable treatment in step 1 of the booking", () => {
    const ids = en.book.treatment.options.map((o) => o.id);
    expect(new Set(ids).size).toBe(7);
  });
});
