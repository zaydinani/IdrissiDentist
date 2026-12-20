import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { settle } from "./settle";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "idrissi-consent", value: "analytics:0", url: baseURL! }]);
  await context.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
});

async function jsonLdTypes(page: Page): Promise<string[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((b) => (JSON.parse(b) as { "@type": string })["@type"]);
}

async function seriousAxe(page: Page) {
  await settle(page);
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test.describe("team", () => {
  test("shows all four people and books with the chosen dentist", async ({ page }) => {
    await page.goto("/en/team");
    for (const name of ["Dr. Salma Idrissi", "Dr. Youssef Bennani", "Imane", "Khadija"]) {
      await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
    }
    await expect(page.getByRole("link", { name: "Book with Dr. Idrissi" })).toHaveAttribute(
      "href",
      /\/en\/book\?.*dentist=salma-idrissi/,
    );
    await expect(page.getByRole("link", { name: "Book with Dr. Bennani" })).toHaveAttribute(
      "href",
      /dentist=youssef-bennani/,
    );
    await expect(page.getByRole("link", { name: "First available" })).toHaveAttribute(
      "href",
      /dentist=any/,
    );
    await expect(page.getByText("Tuesday & Thursday")).toBeVisible();
  });
});

test.describe("first visit", () => {
  test("shows the four things to bring and the minute-by-minute plan", async ({ page }) => {
    await page.goto("/en/first-visit");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("first visit");
    await expect(page.getByText("Your ID card")).toBeVisible();
    await expect(page.getByText("Your plan, in plain words")).toBeVisible();
    await expect(page.getByRole("link", { name: "Children's care" })).toHaveAttribute(
      "href",
      "/en/care/children",
    );
  });
});

test.describe("clinic", () => {
  test("marks today in the week table and carries Dentist data", async ({ page }) => {
    await page.goto("/en/clinic");
    const today = new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      timeZone: "Africa/Casablanca",
    }).format(new Date());
    await expect(page.locator("dt", { hasText: today }).getByText("Today")).toBeVisible();
    expect(await jsonLdTypes(page)).toContain("Dentist");
    await expect(page.getByText("Closed · emergencies by phone")).toBeVisible();
    // No map script: a static frame and a plain link only.
    await expect(page.locator('iframe, script[src*="map"]')).toHaveCount(0);
  });
});

test.describe("faq", () => {
  test("filters by topic and by search, with an empty state", async ({ page }) => {
    await page.goto("/en/faq");
    expect(await jsonLdTypes(page)).toContain("FAQPage");
    const questions = page.locator('button[aria-controls$="-answer"]');
    await expect(questions).toHaveCount(15);

    const topics = page.getByRole("navigation", { name: "Topics" });
    await topics.getByRole("button", { name: /Cost, insurance & payment/ }).click();
    await expect(questions).toHaveCount(3);
    await expect(page.getByRole("button", { name: /How can I pay\?/ })).toBeVisible();

    await topics.getByRole("button", { name: /^All/ }).click();
    await page.getByRole("searchbox", { name: "Search the questions" }).fill("zzzz");
    await expect(page.getByText("No question matches “zzzz”.")).toBeVisible();
    await page.getByRole("searchbox", { name: "Search the questions" }).fill("child");
    await expect(
      page.getByRole("button", { name: /From what age can children come\?/ }),
    ).toBeVisible();
  });

  test("a deep link opens its question", async ({ page }) => {
    await page.goto("/en/faq#how-to-pay");
    const button = page.locator("#how-to-pay-button");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#how-to-pay-answer")).toBeVisible();
  });

  test("the accordion toggles with the keyboard", async ({ page }) => {
    await page.goto("/en/faq");
    const button = page.locator("#insurance-button");
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-expanded", "false");
  });
});

test.describe("visit pages accessibility", () => {
  for (const path of ["/team", "/first-visit", "/clinic", "/faq"]) {
    for (const locale of ["en", "ar"]) {
      for (const theme of ["light", "dark"]) {
        test(`/${locale}${path} ${theme} has no serious axe issues`, async ({ page }) => {
          await page.addInitScript((t) => localStorage.setItem("idrissi-theme", t), theme);
          await page.emulateMedia({ reducedMotion: "reduce" });
          await page.goto(`/${locale}${path}`);
          expect(await seriousAxe(page)).toEqual([]);
        });
      }
    }
  }
});
