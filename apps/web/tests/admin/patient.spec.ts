import type { Page } from "@playwright/test";
import { ADMIN_E2E } from "./env";
import { expect, signIn, test } from "./helpers";

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "idrissi-consent", value: "analytics:0", url: ADMIN_E2E.webUrl },
  ]);
  await context.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
});

const continueButton = (page: Page) => page.getByRole("button", { name: "Continue" });

test.describe("website and desk together", () => {
  test("an online booking from the website reaches the desk", async ({ page, browser }) => {
    await signIn(page, "reception");
    const needs = page.getByRole("link", { name: /bookings? waiting confirmation/ });
    const before = Number((await needs.textContent())?.match(/\d+/)?.[0] ?? 0);

    const visitor = await browser.newContext({ timezoneId: "Africa/Casablanca" });
    await visitor.addCookies([
      { name: "idrissi-consent", value: "analytics:0", url: ADMIN_E2E.webUrl },
    ]);
    await visitor.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
    const site = await visitor.newPage();
    await site.goto(`${ADMIN_E2E.webUrl}/en/book`);
    await site.getByLabel(/Check-up \/ not sure/).check();
    await continueButton(site).click();
    await site.getByLabel(/First available/).check();
    await continueButton(site).click();
    await site.getByRole("button", { name: "Next month" }).click();
    const free = site.locator('[role="grid"] button[data-status="free"]');
    await free.first().click();
    await continueButton(site).click();
    const time = site.locator('input[name="time"]:not([disabled])').first();
    await site.locator(`label[for="${await time.getAttribute("id")}"]`).click();
    await continueButton(site).click();
    await site.getByLabel("Full name").fill("Online Patient Test");
    await site.getByLabel("Phone").fill("06 98 76 54 32");
    await site.getByRole("checkbox", { name: /I agree/ }).check();
    await continueButton(site).click();
    await site.waitForTimeout(3000);
    await site.getByRole("button", { name: "Confirm booking" }).click();
    await expect(site).toHaveURL(/\/en\/book\/confirmed\?ref=/);

    await visitor.close();

    await page.goto("/en/admin");
    await expect(needs).toContainText(String(before + 1));
    await page.goto("/en/admin/appointments?q=Online%20Patient%20Test&from=&to=");
    const row = page.getByRole("row", { name: /Online Patient Test/ });
    await expect(row).toContainText("Waiting confirmation");
    await expect(row).toContainText("Online");
  });

  test("a patient can't cancel online inside 24 hours", async ({ page }) => {
    await page.goto(`/en/appointment/${ADMIN_E2E.tokens.inside24h}`);
    await expect(page.getByRole("heading", { name: "Less than 24 hours to go" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Cancel/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Call/ }).first()).toBeVisible();
  });

  test("further out, the same patient page can still cancel", async ({ page }) => {
    await page.goto(`/en/appointment/${ADMIN_E2E.tokens.farAway}`);
    await expect(page.getByRole("button", { name: /Cancel/ }).first()).toBeVisible();
  });
});
