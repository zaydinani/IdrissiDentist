import type { Page } from "@playwright/test";
import { ADMIN_E2E } from "./env";
import { expect, signIn, test } from "./helpers";

const toast = (page: Page) => page.locator('[aria-live="polite"][aria-relevant="additions"]');

test.describe("the desk on a working day", () => {
  test("sign in with two-step code, then confirm → arrived → done from Today", async ({ page }) => {
    await signIn(page, "reception");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Khadija");

    const name = "Hamza Alaoui";
    for (const [step, status] of [
      ["Confirm", "Confirmed"],
      ["Arrived", "In the chair"],
      ["Done", "Done"],
    ] as const) {
      await page.getByRole("button", { name: `${step} · ${name}` }).click();
      await expect(toast(page)).toContainText(`${name}: ${status}`);
    }
    await expect(page.getByRole("button", { name: new RegExp(`· ${name}$`) })).toHaveCount(0);
  });

  test("book a phone visit by clicking a free time in the Agenda", async ({ page }) => {
    await signIn(page, "reception");
    await page.goto("/en/admin/agenda");
    // Wednesday, Dr. Idrissi's lane: free between 09:30 and 10:15 in the demo week.
    const wednesday = page.locator(
      `[data-date="${addDays(ADMIN_E2E.today, 1)}"][data-lane="salma-idrissi"]`,
    );
    await expect(wednesday).toBeVisible();
    await page
      .locator("span", { hasText: /^09:00$/ })
      .first()
      .scrollIntoViewIfNeeded();
    const box = (await wednesday.boundingBox())!;
    const nine = (await page
      .locator("span", { hasText: /^09:00$/ })
      .first()
      .boundingBox())!;
    const hourPx = 60 * 1.3;
    await page.mouse.click(box.x + box.width / 2, nine.y + nine.height / 2 + hourPx * 0.6);

    const dialog = page.getByRole("dialog", { name: "Phone booking" });
    await expect(dialog).toBeVisible();
    await dialog.locator("#pb-name").fill("Phone Patient Test");
    await dialog.locator("#pb-phone").fill("06 11 22 33 44");
    await dialog.getByRole("checkbox", { name: /agrees/ }).check();
    await dialog.getByRole("button", { name: "Book it", exact: true }).click();
    await expect(toast(page)).toContainText("Booked: Phone Patient Test");
    await expect(page.getByRole("button", { name: /Phone Patient Test/ })).toBeVisible();
  });

  test("drag a visit to a new time, confirm, and it moves", async ({ page }) => {
    await signIn(page, "reception");
    await page.goto("/en/admin/agenda");
    const block = page.getByRole("button", { name: /^16:00\s*Meryem Chraibi/ });
    await expect(block).toBeVisible();
    await block.scrollIntoViewIfNeeded();
    const b = (await block.boundingBox())!;
    const x = b.x + b.width / 2;
    const y = b.y + 6;
    await page.mouse.move(x, y);
    await page.mouse.down();
    // 45 minutes down: 16:00 → 16:45, free until Anas El Fassi at 17:30.
    for (let i = 1; i <= 5; i++) await page.mouse.move(x, y + (45 * 1.3 * i) / 5);
    await page.mouse.up();

    const dialog = page.getByRole("dialog", { name: /Move Meryem Chraibi/ });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /^Move to / }).click();
    await expect(toast(page)).toContainText("Moved to");
    await expect(page.getByRole("button", { name: /^16:45\s*Meryem Chraibi/ })).toBeVisible();
  });

  test("cancel a visit with a reason", async ({ page }) => {
    await signIn(page, "reception");
    const name = "Karim Lahlou";
    await page.getByRole("button", { name: `More actions for ${name}` }).click();
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: `Cancel ${name}’s visit?` });
    await dialog.getByRole("button", { name: "Cancel the visit" }).click();
    await expect(dialog.locator("#cancel-reason-error")).toHaveText("Write a short reason.");
    await dialog.getByLabel("Reason").fill("Called to say he is travelling");
    await dialog.getByRole("button", { name: "Cancel the visit" }).click();
    await expect(dialog).toBeHidden();
    await expect(toast(page)).toContainText(`${name}: Cancelled`);
    await page.goto("/en/admin/appointments?q=Karim%20Lahlou");
    await expect(page.getByRole("row", { name: /Karim Lahlou/ }).first()).toContainText(
      "Cancelled",
    );
  });
});

function addDays(date: string, n: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
