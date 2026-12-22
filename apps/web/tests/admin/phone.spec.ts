import type { Page } from "@playwright/test";
import { expect, expectNoSeriousAxe, signIn, test } from "./helpers";

// The dashboard on a phone (390 wide) and a small tablet (768): every screen fits the width,
// stays free of serious axe issues, and the menu opens as a drawer.
const DESK = [
  "",
  "/agenda",
  "/appointments",
  "/schedule",
  "/services",
  "/messages",
  "/data-requests",
  "/team",
  "/settings",
  "/activity",
] as const;

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
}

async function expectNoSidewaysScroll(page: Page, screen: string) {
  const { scroll, width } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    width: window.innerWidth,
  }));
  expect(scroll, `${screen || "today"} scrolls sideways`).toBeLessThanOrEqual(width);
}

test.describe("dashboard on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  for (const locale of ["en", "ar"] as const) {
    test(`${locale}: every screen fits 390px with no serious axe issues`, async ({ page }) => {
      test.setTimeout(180_000);
      await signIn(page, "owner", locale);
      for (const screen of DESK) {
        await page.goto(`/${locale}/admin${screen}`);
        await settle(page);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expectNoSidewaysScroll(page, screen);
        await expectNoSeriousAxe(page);
      }
    });
  }

  test("the menu opens as a drawer and moves between screens", async ({ page }) => {
    await signIn(page, "owner");
    const nav = page.getByRole("navigation").first();
    await expect(nav.getByRole("link", { name: "Team" })).toBeHidden();
    await page.getByRole("button", { name: "Menu" }).click();
    await nav.getByRole("link", { name: "Team" }).click();
    await page.waitForURL(/\/en\/admin\/team$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Team");
    await expect(nav.getByRole("link", { name: "Team" })).toBeHidden();
  });

  test("the agenda opens on one day, and a week view can still be asked for", async ({ page }) => {
    await signIn(page, "owner");
    await page.goto("/en/admin/agenda");
    await settle(page);
    await expect(page.getByRole("button", { name: "Day", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.goto("/en/admin/agenda?view=week");
    await settle(page);
    await expect(page.getByRole("button", { name: "Week", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("a visit's detail fits the phone", async ({ page }) => {
    await signIn(page, "owner");
    await page.goto("/en/admin/appointments");
    await settle(page);
    await page
      .getByRole("link", { name: /^Open appointment/ })
      .first()
      .click();
    await page.waitForURL(/\/admin\/appointments\/[^/?]+$/);
    await settle(page);
    await expect(page.getByRole("heading", { name: "History" })).toBeVisible();
    await expectNoSidewaysScroll(page, "detail");
    await expectNoSeriousAxe(page);
  });
});

test.describe("dashboard on a small tablet", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("every screen fits 768px", async ({ page }) => {
    test.setTimeout(120_000);
    await signIn(page, "owner");
    for (const screen of DESK) {
      await page.goto(`/en/admin${screen}`);
      await settle(page);
      await expectNoSidewaysScroll(page, screen);
    }
  });
});
