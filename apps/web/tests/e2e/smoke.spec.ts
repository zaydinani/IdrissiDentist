import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const LOCALES = [
  { locale: "en", dir: "ltr" },
  { locale: "fr", dir: "ltr" },
  { locale: "ar", dir: "rtl" },
] as const;

test.describe("shell", () => {
  for (const { locale, dir } of LOCALES) {
    test(`/${locale} renders with the right language and direction`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    });
  }

  test("/ redirects to a locale", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/(en|fr|ar)$/);
  });

  test("unknown pages return the localized 404", async ({ page }) => {
    const response = await page.goto("/en/does-not-exist");
    expect(response?.status()).toBe(404);
  });

  test("sends the security headers", async ({ request }) => {
    const response = await request.get("/en");
    const headers = response.headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("theme choice persists without a flash", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("idrissi-theme", "dark"));
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("hydrates with no console errors (CSP lets the app run)", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto("/en");
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  for (const { locale } of LOCALES) {
    test(`/${locale} has no serious accessibility issues`, async ({ page }) => {
      // Measure the final colours, not a fade-in halfway through.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}`);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      const serious = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(
        serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
      ).toEqual([]);
    });
  }
});
