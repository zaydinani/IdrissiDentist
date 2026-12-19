import { expect, test } from "@playwright/test";

test.describe("global layout", () => {
  test("language switch keeps the current page", async ({ page }) => {
    await page.goto("/en/kit");
    const nav = page.getByRole("navigation", { name: "Language" }).first();
    await expect(nav.getByRole("link", { name: "Français" })).toHaveAttribute("href", "/fr/kit");
    await expect(nav.getByRole("link", { name: "العربية" })).toHaveAttribute("href", "/ar/kit");
  });

  test("emergency bar always offers the phone", async ({ page }) => {
    await page.goto("/en");
    const banner = page.getByRole("banner");
    await expect(banner.getByRole("link", { name: /\+212/ })).toHaveAttribute("href", /^tel:\+212/);
    // The live opening status joins the bar from tablets up (phones keep it to one line).
    if (test.info().project.name !== "phone-360") {
      await expect(
        banner.getByText(/Open now|Open ·|Closing soon|Back at|Opens today|Closed/),
      ).toBeVisible();
    }
  });

  test("intro plays once per session and never with reduced motion", async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "");
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", "", { timeout: 3000 });
    await page.reload();
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", "");
    await context.close();

    const calm = await browser.newContext({ reducedMotion: "reduce" });
    const calmPage = await calm.newPage();
    await calmPage.goto("/en");
    await expect(calmPage.locator("html")).not.toHaveAttribute("data-intro", "");
    await calm.close();
  });

  test("cookie choice is remembered and can be changed", async ({ page }) => {
    await page.goto("/en");
    const banner = page.getByRole("region", { name: "Cookies" });
    await banner.getByRole("button", { name: "Essential only" }).click();
    await expect(banner).toBeHidden();
    await page.reload();
    await expect(page.getByRole("region", { name: "Cookies" })).toBeHidden();
    await page.getByRole("button", { name: "Cookie settings" }).click();
    await expect(page.getByRole("switch", { name: /Visit counting/ })).not.toBeChecked();
  });
});

test.describe("phone menu", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024, "phones and tablets only");

  test("opens as a modal, closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/en");
    await page.evaluate(() => document.documentElement.removeAttribute("data-intro"));
    const toggle = page.getByRole("button", { name: "Menu" });
    await toggle.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Book a visit" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
  });
});
