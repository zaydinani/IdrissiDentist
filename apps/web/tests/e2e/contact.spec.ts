import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { settle } from "./settle";

let ipCounter = 0;

test.beforeEach(async ({ context, baseURL }, info) => {
  await context.addCookies([{ name: "idrissi-consent", value: "analytics:0", url: baseURL! }]);
  await context.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
  // One address per test, so the per-connection limit never leaks between tests.
  ipCounter += 1;
  await context.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${info.workerIndex}.${info.retry}.${ipCounter}`,
  });
});

async function fillValid(page: Page) {
  await page.getByLabel("Full name").fill("Nadia El Amrani");
  await page.getByLabel("Phone").fill("06 12 34 56 78");
  await page.getByLabel("Your message").fill("Do you see children on Saturdays?");
  await page.getByRole("checkbox").check();
}

async function seriousAxe(page: Page) {
  await settle(page);
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test.describe("contact", () => {
  test("shows every way in, and calls first for pain", async ({ page }) => {
    await page.goto("/en/contact");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Talk");
    await expect(page.getByText("Don't write. Call.")).toBeVisible();
    await expect(page.getByRole("link", { name: /^Call \+212/ })).toHaveAttribute("href", /^tel:/);
    await expect(page.locator('a[href^="https://wa.me/"]').first()).toBeVisible();
    await expect(page.getByRole("link", { name: "booking online" })).toHaveAttribute(
      "href",
      /\/en\/book/,
    );
  });

  test("an empty form lists what is missing and sends nothing", async ({ page }) => {
    await page.goto("/en/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    const summary = page.getByRole("alert").filter({ hasText: "Please check" });
    await expect(summary).toBeFocused();
    await expect(page.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Phone")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveURL(/\/en\/contact$/);

    // Fixing a field clears its error.
    await page.getByLabel("Full name").fill("Nadia");
    await expect(page.getByLabel("Full name")).not.toHaveAttribute("aria-invalid", "true");
  });

  test("a bad phone number gets a clear message", async ({ page }) => {
    await page.goto("/en/contact");
    await fillValid(page);
    await page.getByLabel("Phone").fill("123");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Enter a phone number we can call").first()).toBeVisible();
  });

  test("too fast is refused, then a real send lands on thank you", async ({ page }) => {
    await page.goto("/en/contact");
    await fillValid(page);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("That was quick.")).toBeVisible();
    // The fields survive the refusal.
    await expect(page.getByLabel("Full name")).toHaveValue("Nadia El Amrani");

    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page).toHaveURL(/\/en\/thank-you$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Thank");
    await expect(page.getByText("Khadija at the front desk")).toBeVisible();
  });

  test("a filled honeypot looks sent but is dropped", async ({ page }) => {
    await page.goto("/en/contact");
    await fillValid(page);
    await page.locator('input[name="website"]').evaluate((el) => {
      (el as HTMLInputElement).value = "http://spam.test";
    });
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page).toHaveURL(/\/en\/thank-you$/);
  });

  test("the sixth message in ten minutes is refused", async ({ page }) => {
    test.slow();
    await page.goto("/en/contact");
    await fillValid(page);
    await page.waitForTimeout(3100);
    for (let i = 0; i < 5; i++) {
      await page.goto("/en/contact");
      await fillValid(page);
      await page.waitForTimeout(3100);
      await page.getByRole("button", { name: "Send message" }).click();
      await expect(page).toHaveURL(/\/en\/thank-you$/);
    }
    await page.goto("/en/contact");
    await fillValid(page);
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Too many messages from this connection")).toBeVisible();
  });
});

test.describe("thank you", () => {
  test("is kept out of search and offers next steps", async ({ page }) => {
    await page.goto("/en/thank-you");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const next = page.getByRole("navigation", { name: "While you wait" });
    for (const href of ["/en/faq", "/en/first-visit", "/en/clinic"]) {
      await expect(next.locator(`a[href="${href}"]`)).toBeVisible();
    }
    await expect(page.getByRole("link", { name: "Call us" })).toHaveAttribute("href", /^tel:/);
  });
});

test.describe("contact pages accessibility", () => {
  for (const path of ["/contact", "/thank-you"]) {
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

  test("the error state has no serious axe issues", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Please check" })).toBeVisible();
    expect(await seriousAxe(page)).toEqual([]);
  });
});
