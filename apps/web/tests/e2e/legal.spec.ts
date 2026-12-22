import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { brand } from "../../src/brand.config";

let ipCounter = 0;

test.beforeEach(async ({ context, baseURL }, info) => {
  await context.addCookies([{ name: "idrissi-consent", value: "analytics:0", url: baseURL! }]);
  await context.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
  ipCounter += 1;
  await context.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${info.workerIndex}.${info.retry}.${ipCounter}`,
  });
});

async function seriousAxe(page: Page) {
  // Let entrance animations finish: a card caught mid-fade reads as low contrast.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(
          (a) =>
            a.timeline instanceof DocumentTimeline &&
            a.playState === "running" &&
            a.effect?.getTiming().iterations !== Infinity,
        )
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test.describe("legal", () => {
  test("follows the template-notice switch and has a working table of contents", async ({
    page,
  }) => {
    await page.goto("/en/legal");
    if (brand.features.showTemplateNotices) {
      await expect(page.getByRole("note")).toContainText("Template text.");
    } else {
      await expect(page.getByText("Template text.")).toHaveCount(0);
    }
    const toc = page.getByRole("navigation", { name: "On this page" });
    await expect(toc.getByRole("listitem")).toHaveCount(4);
    await toc.getByRole("link", { name: /Booking terms/ }).click();
    await expect(page).toHaveURL(/#booking-terms$/);
    await expect(page.getByRole("heading", { name: "Booking terms" })).toBeInViewport();
    await expect(page.getByText("No payment online", { exact: true })).toBeVisible();
    await expect(page.getByText(/MAD/)).toHaveCount(0);
    expect(await seriousAxe(page)).toEqual([]);
  });
});

test.describe("privacy", () => {
  test("statistics are off by default and switch with the banner's cookie", async ({ page }) => {
    await page.goto("/en/privacy");
    // The template notice (it names the CNDP declaration) follows the brand switch.
    if (brand.features.showTemplateNotices) {
      await expect(page.getByRole("note")).toContainText("CNDP");
    } else {
      await expect(page.getByText("Template text.")).toHaveCount(0);
    }
    const stats = page.getByRole("switch", { name: "Statistics" });
    await expect(stats).not.toBeChecked();
    await expect(page.getByRole("switch", { name: "Essential" })).toBeChecked();
    await expect(page.getByRole("switch", { name: "Essential" })).toBeDisabled();
    await expect(page.getByRole("switch", { name: "Preferences" })).toBeDisabled();

    // The switch is visually a track; people click it like the banner's switches.
    await page.locator('label[for="cookie-statistics"]').click();
    await expect(stats).toBeChecked();
    const consent = (await page.context().cookies()).find((c) => c.name === "idrissi-consent");
    expect(consent?.value).toBe("analytics:1");
  });

  test("Change cookie settings opens the banner's settings", async ({ page }) => {
    await page.goto("/en/privacy");
    await page.getByRole("button", { name: "Change cookie settings" }).click();
    await expect(page.getByRole("button", { name: "Save choice" })).toBeVisible();
  });

  test("a data request lists what's missing, then gives a reference", async ({ page }) => {
    await page.goto("/en/privacy");
    const form = page.locator("#data-request");
    await form.getByRole("button", { name: "Send my request" }).click();
    await expect(form.getByRole("alert").filter({ hasText: "Please check" })).toBeFocused();

    await form.getByRole("radio", { name: "Delete it" }).click();
    await form.getByLabel("Full name").fill("Nadia El Amrani");
    await form.getByLabel("Phone used for booking").fill("06 12 34 56 78");
    await form.getByRole("checkbox").check();
    await page.waitForTimeout(3000);
    await form.getByRole("button", { name: "Send my request" }).click();
    await expect(form.getByRole("heading", { name: "Request received" })).toBeVisible();
    await expect(form.getByText(/D-\d{4}/)).toBeVisible();
    expect(await seriousAxe(page)).toEqual([]);
  });
});

test.describe("error pages", () => {
  test("404 is localised, with quick links and the phone", async ({ page }) => {
    const response = await page.goto("/en/this-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("gone missing");
    await expect(page.getByRole("link", { name: "Our care" })).toHaveAttribute("href", "/en/care");
    await expect(page.getByRole("link", { name: /^Call \+212/ })).toHaveAttribute("href", /^tel:/);
    expect(await seriousAxe(page)).toEqual([]);

    await page.goto("/ar/this-does-not-exist");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("مفقودة");
    await expect(page.getByRole("link", { name: "علاجاتنا" })).toHaveAttribute("href", "/ar/care");
  });

  test("404 and 500 keep the saved dark theme", async ({ page, context }) => {
    // Next sends these as an error shell without our head script; the header replays it.
    await context.addInitScript(() => localStorage.setItem("idrissi-theme", "dark"));
    await page.goto("/en/this-does-not-exist");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.goto("/en/kit/error-demo");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("500 apologises and keeps the phone reachable", async ({ page }) => {
    const response = await page.goto("/en/kit/error-demo");
    expect(response?.status()).toBe(500);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("on our side");
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/en");
    await expect(page.getByRole("link", { name: /^Call \+212/ })).toHaveAttribute("href", /^tel:/);
    await expect(page.getByRole("link", { name: "WhatsApp us" })).toBeVisible();
    expect(await seriousAxe(page)).toEqual([]);
  });
});
