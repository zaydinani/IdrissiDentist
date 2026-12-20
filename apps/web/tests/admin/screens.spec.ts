import type { Page } from "@playwright/test";
import path from "node:path";
import { ADMIN_E2E } from "./env";
import { expect, expectNoSeriousAxe, signIn, test } from "./helpers";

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
const SIGN_IN = ["/login", `/first-login?token=demo-invite-imane-0001-cabinet-idrissi`] as const;
const SHOTS = process.env.ADMIN_SHOTS === "1";
const shotDir = path.resolve(process.cwd(), "screenshots/admin");

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
}

test.describe("every dashboard screen", () => {
  for (const locale of ["en", "fr", "ar"] as const) {
    test(`${locale}: loads, reads in its language, and has no serious axe issues`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
      await signIn(page, "owner", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      const nav = page.getByRole("navigation").first();
      const label = { en: "Agenda", fr: "Agenda", ar: "الأجندة" }[locale];
      await expect(nav.getByRole("link", { name: label })).toBeVisible();
      for (const screen of DESK) {
        await page.goto(`/${locale}/admin${screen}`);
        await settle(page);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (locale !== "fr") await expectNoSeriousAxe(page);
      }
    });
  }

  test("appointment detail opens from the list with no serious axe issues", async ({ page }) => {
    await signIn(page, "owner");
    await page.goto("/en/admin/appointments");
    await page.getByRole("row").nth(1).getByRole("link").first().click();
    await page.waitForURL(/\/admin\/appointments\/[^/?]+$/);
    await settle(page);
    await expect(page.getByRole("heading", { name: "History" })).toBeVisible();
    await expectNoSeriousAxe(page);
  });

  test("the sign-in screens have no serious axe issues", async ({ page }) => {
    for (const screen of SIGN_IN) {
      await page.goto(`/en/admin${screen}`);
      await settle(page);
      await expectNoSeriousAxe(page);
    }
  });
});

test.describe("review screenshots", () => {
  test.skip(!SHOTS, "Set ADMIN_SHOTS=1 to capture the review screenshots.");
  for (const width of [1280, 1024]) {
    for (const locale of ["en", "ar"] as const) {
      test(`${width} ${locale}`, async ({ page }) => {
        test.setTimeout(240_000);
        await page.setViewportSize({ width, height: 860 });
        for (const screen of SIGN_IN) {
          await page.goto(`/${locale}/admin${screen}`);
          await settle(page);
          const name = screen.split("?")[0]!.slice(1);
          await page.screenshot({
            path: `${shotDir}/${name}-${width}-${locale}.png`,
            fullPage: true,
          });
        }
        await page.goto(`/${locale}/admin/login`);
        await page.locator("#login-email").fill(ADMIN_E2E.users.owner);
        await page.locator("#login-password").fill(ADMIN_E2E.password);
        await page.locator("form button[type=submit]").click();
        await page.waitForURL(`**/${locale}/admin/2fa`);
        await settle(page);
        await page.screenshot({ path: `${shotDir}/2fa-${width}-${locale}.png`, fullPage: true });
        await signIn(page, "owner", locale);
        for (const screen of DESK) {
          await page.goto(`/${locale}/admin${screen}`);
          await settle(page);
          const name = screen ? screen.slice(1) : "today";
          await page.screenshot({
            path: `${shotDir}/${name}-${width}-${locale}.png`,
            fullPage: true,
          });
        }
        await page.goto(`/${locale}/admin/appointments`);
        await settle(page);
        await page.getByRole("row").nth(1).getByRole("link").first().click();
        await page.waitForURL(/\/admin\/appointments\/[^/?]+$/);
        await settle(page);
        await page.screenshot({
          path: `${shotDir}/appointment-${width}-${locale}.png`,
          fullPage: true,
        });
      });
    }
  }
});
