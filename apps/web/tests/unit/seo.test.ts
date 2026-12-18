import { describe, expect, it } from "vitest";
import { pageMetadata, pageUrl } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, dentistJsonLd, faqJsonLd, serializeJsonLd } from "@/lib/seo/jsonld";

describe("pageMetadata", () => {
  it("sets canonical, hreflang for every locale and x-default", () => {
    const m = pageMetadata({ locale: "fr", path: "/care", title: "T", description: "D" });
    expect(m.alternates?.canonical).toBe(pageUrl("fr", "/care"));
    const langs = m.alternates?.languages as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["ar", "en", "fr", "x-default"]);
    expect(langs["x-default"]).toBe(pageUrl("en", "/care"));
    expect(m.robots).toBeUndefined();
  });

  it("marks private pages noindex", () => {
    const m = pageMetadata({
      locale: "en",
      path: "/thank-you",
      title: "T",
      description: "D",
      noindex: true,
    });
    expect(m.robots).toEqual({ index: false, follow: false });
  });

  it("builds home without a trailing slash", () => {
    expect(pageUrl("ar", "/")).toMatch(/\/ar$/);
  });
});

describe("JSON-LD", () => {
  it("escapes < so a value cannot close the script", () => {
    const out = serializeJsonLd(faqJsonLd([{ question: "</script>", answer: "a" }]));
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).mainEntity[0].name).toBe("</script>");
  });

  it("numbers breadcrumb items from 1 with absolute URLs", () => {
    const b = breadcrumbJsonLd("en", [
      { name: "Home", path: "/" },
      { name: "Care", path: "/care" },
    ]) as { itemListElement: { position: number; item: string }[] };
    expect(b.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(b.itemListElement[1]?.item).toBe(pageUrl("en", "/care"));
  });

  it("lists one opening spec per range and no price or rating", () => {
    const d = dentistJsonLd(
      "en",
      {
        "1": [
          { start: "09:00", end: "13:00" },
          { start: "15:00", end: "19:00" },
        ],
        "0": [],
      } as never,
      "x",
    );
    expect((d.openingHoursSpecification as unknown[]).length).toBe(2);
    expect(d).not.toHaveProperty("priceRange");
    expect(d).not.toHaveProperty("aggregateRating");
  });
});
