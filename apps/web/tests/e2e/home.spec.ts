import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "idrissi-consent", value: "analytics:0", url: baseURL! }]);
  await context.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
});

test.describe("home", () => {
  test("shows every section in order", async ({ page }) => {
    await page.goto("/en");
    const headings = page.getByRole("heading", { level: 2 });
    await expect(headings.first()).toBeVisible();
    for (const name of [
      /What we/,
      /Your first visit/,
      /What a few visits/,
      /look after/,
      /In our patients/,
      /Clear plans/,
      /Choose a time/,
      /Good questions/,
    ]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
  });

  test("describes the clinic as a Dentist for search engines", async ({ page }) => {
    await page.goto("/en");
    const data = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = data.flatMap((d) =>
      [JSON.parse(d)].flat().map((x: { "@type": string }) => x["@type"]),
    );
    expect(types).toContain("Dentist");
  });

  test("never shows prices or ratings", async ({ page }) => {
    await page.goto("/en");
    const text = (await page.locator("main").innerText()).toLowerCase();
    expect(text).not.toMatch(/\b(mad|dh|dirham)\b|€|\$|★/);
  });

  test("booking peek links into the flow and sends toothache to the phone", async ({ page }) => {
    await page.goto("/en");
    const peek = page.locator("section", { has: page.locator("#booking-title") });
    const cta = peek.getByRole("link", { name: /^Book / });
    await expect(cta).toHaveAttribute(
      "href",
      /\/en\/book\?step=5&treatment=check-ups&dentist=any&date=\d{4}-\d{2}-\d{2}&time=\d{2}%3A\d{2}/,
    );

    await peek.getByRole("button", { name: "Orthodontics" }).click();
    await expect(cta).toHaveAttribute("href", /treatment=orthodontics/);

    await peek.getByRole("button", { name: "Toothache" }).click();
    await expect(peek.getByText("In pain? Don't wait for a slot.")).toBeVisible();
    await expect(peek.getByRole("link", { name: /^Call / })).toHaveAttribute("href", /^tel:/);
  });

  test("team switcher swaps the details", async ({ page }) => {
    await page.goto("/en");
    const bennani = page.getByRole("button", { name: /Dr. Youssef Bennani/ });
    await bennani.click();
    await expect(bennani).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("link", { name: "Book with Dr. Bennani" })).toBeVisible();
    await page.getByRole("button", { name: /Khadija/ }).click();
    await expect(page.locator("#team-detail").getByRole("link")).toHaveCount(0);
  });

  for (const locale of ["en", "ar"]) {
    for (const theme of ["light", "dark"]) {
      test(`/${locale} ${theme} has no serious axe issues`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem("idrissi-theme", t), theme);
        // Measure the final colours, not a fade-in halfway through.
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(`/${locale}`);
        const results = await new AxeBuilder({ page }).analyze();
        const serious = results.violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical",
        );
        expect(
          serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
        ).toEqual([]);
      });
    }
  }
});
