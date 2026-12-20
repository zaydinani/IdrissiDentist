import { ADMIN_E2E } from "./env";
import { expect, signIn, test, totp, typeCode } from "./helpers";

test.describe("roles and new accounts", () => {
  test("a practitioner can't open Settings, and the menu doesn't offer it", async ({ page }) => {
    await signIn(page, "practitioner");
    const nav = page.getByRole("navigation", { name: "Dashboard" });
    await expect(nav.getByRole("link", { name: "Today" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Settings" })).toHaveCount(0);
    await page.goto("/en/admin/settings");
    await expect(page.getByRole("heading", { name: "Not part of your role." })).toBeVisible();
    // The API refuses too, whatever the screen shows.
    const res = await page.request.get("/api/admin/settings");
    expect(res.status()).toBe(403);
  });

  test("invite → first sign-in → two-step setup → Today", async ({ page, browser }) => {
    await signIn(page, "owner");
    await page.goto("/en/admin/team");
    await page.getByRole("button", { name: "Invite someone" }).click();
    const dialog = page.getByRole("dialog", { name: "Invite someone" });
    await dialog.locator("#invite-name").fill("Sanae Test");
    await dialog.locator("#invite-email").fill("sanae@cabinet-idrissi.test");
    await dialog.getByRole("button", { name: "Create the account" }).click();
    const created = page.getByRole("dialog", { name: "Account created" });
    const link = await created.getByRole("textbox", { name: "First sign-in link" }).inputValue();
    expect(link).toContain("/admin/first-login");

    const context = await browser.newContext({ timezoneId: "Africa/Casablanca" });
    const guest = await context.newPage();
    await guest.clock.setFixedTime(ADMIN_E2E.now);
    await guest.goto(link.replace(/^https?:\/\/[^/]+/, ADMIN_E2E.webUrl));
    await guest.locator("#new-password").fill("quiet-harbour-window-41");
    await guest.locator("#confirm-password").fill("quiet-harbour-window-41");
    await guest.getByRole("button", { name: "Continue to step 2" }).click();

    const key = (await guest.locator("code").first().textContent())!.replace(/\s/g, "");
    expect(key).toMatch(/^[A-Z2-7]{16,}$/);
    await typeCode(guest, totp(key), /Turn on two-step/);
    await guest.getByRole("button", { name: "Turn on two-step sign-in" }).click();
    await expect(guest.getByRole("heading", { level: 1 })).toContainText("backup");
    await guest.getByRole("button", { name: "Open the dashboard" }).click();
    await guest.waitForURL(/\/en\/admin\/?$/);
    await expect(guest.getByRole("heading", { level: 1 })).toContainText("Sanae");
    await context.close();

    await page.reload();
    await expect(page.getByRole("row", { name: /Sanae Test/ })).toContainText("On");
  });
});
