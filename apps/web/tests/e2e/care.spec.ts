import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { settle } from "./settle";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "idrissi-consent", value: "analytics:0", url: baseURL! }]);
  await context.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
});

const SLUGS = ["check-ups", "fillings", "children", "orthodontics", "crowns-implants"] as const;

async function jsonLdTypes(page: Page): Promise<string[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((b) => {
    const data = JSON.parse(b) as { "@type": string } | { "@type": string }[];
    return (Array.isArray(data) ? data : [data]).map((d) => d["@type"]);
  });
}

async function seriousAxe(page: Page) {
  await settle(page);
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test.describe("care overview", () => {
  test("lists all six areas, each with its own way in", async ({ page }) => {
    await page.goto("/en/care");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Care/);
    for (const slug of SLUGS) {
      await expect(page.locator(`a[href="/en/care/${slug}"]`)).toHaveCount(1);
    }
    // Emergencies lead to the call-first page, never to booking.
    const urgent = page.locator('[data-category="urgent"]');
    await expect(urgent.getByRole("link", { name: /What to do/ })).toHaveAttribute(
      "href",
      "/en/care/emergencies",
    );
    await expect(urgent.locator('a[href*="/book"]')).toHaveCount(0);
  });

  test("filters by category and announces the count", async ({ page }) => {
    await page.goto("/en/care");
    await expect(page.getByText("6 treatments")).toBeVisible();
    await page.getByRole("radio", { name: "Straightening" }).click();
    await expect(page.getByText("1 treatment", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Orthodontics" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: /Check-ups/ })).toBeHidden();
    await page.getByRole("radio", { name: "All" }).click();
    await expect(page.getByRole("heading", { level: 2, name: /Check-ups/ })).toBeVisible();
  });

  test("never shows prices or ratings", async ({ page }) => {
    await page.goto("/en/care");
    const text = (await page.locator("main").innerText()).toLowerCase();
    expect(text).not.toMatch(/\b(mad|dh|dirham)\b|€|\$|★/);
  });
});

test.describe("treatment pages", () => {
  for (const slug of SLUGS) {
    test(`${slug}: breadcrumb, FAQ and booking times`, async ({ page }) => {
      await page.goto(`/en/care/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await jsonLdTypes(page)).toEqual(["BreadcrumbList", "FAQPage"]);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`/en/care/${slug}$`),
      );
      const times = page.locator("#treatment-times").locator("xpath=ancestor::section[1]");
      const first = times.getByRole("link", { name: /^Book / }).first();
      await expect(first).toHaveAttribute(
        "href",
        new RegExp(`step=5&treatment=${slug}&dentist=\\w[\\w-]*&date=\\d{4}-\\d{2}-\\d{2}&time=`),
      );
    });
  }

  test("orthodontics is Dr. Bennani's, and its times only fall on Tue or Thu", async ({ page }) => {
    await page.goto("/en/care/orthodontics");
    await expect(page.getByRole("heading", { level: 2, name: /Bennani/ })).toBeVisible();
    const links = page
      .locator("#treatment-times")
      .locator("xpath=ancestor::section[1]")
      .getByRole("link", { name: /^Book / });
    const hrefs = await links.evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href).toContain("dentist=youssef-bennani");
      const date = /date=(\d{4}-\d{2}-\d{2})/.exec(href)?.[1] ?? "";
      expect([2, 4]).toContain(new Date(`${date}T12:00:00Z`).getUTCDay());
    }
  });

  test("the first FAQ answer is open and deep links open another", async ({ page }) => {
    await page.goto("/en/care/check-ups");
    const buttons = page.locator("main").getByRole("button", { expanded: true });
    await expect(buttons).toHaveCount(1);
    // A fresh load, as when someone opens a shared link (not a same-page hash change).
    await page.goto("about:blank");
    await page.goto("/en/care/check-ups#x-ray-every-time");
    await expect(page.getByRole("button", { name: /X-ray every time/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  test("an unknown treatment is a 404", async ({ page }) => {
    const res = await page.goto("/en/care/whitening");
    expect(res?.status()).toBe(404);
  });
});

test.describe("emergencies", () => {
  test("is call-first with no booking button in the page body", async ({ page }) => {
    await page.goto("/en/care/emergencies");
    const main = page.locator("main");
    await expect(main.locator('a[href^="tel:"]').first()).toBeVisible();
    await expect(main.locator('a[href*="wa.me"]').first()).toBeVisible();
    await expect(main.locator('a[href*="/book"]')).toHaveCount(0);
    await expect(main.getByText(/call 141 \(SAMU\)/)).toBeVisible();
  });

  test("the picker swaps the first-aid steps", async ({ page }) => {
    await page.goto("/en/care/emergencies");
    await expect(page.getByRole("heading", { level: 3, name: "Strong toothache" })).toBeVisible();
    await page.getByRole("radio", { name: "Knocked-out tooth" }).click();
    await expect(page.getByRole("heading", { level: 3, name: /Knocked-out/ })).toBeVisible();
    await expect(page.getByText(/every minute counts/)).toBeVisible();
    // Keyboard: arrow keys move between situations.
    await page.getByRole("radio", { name: "Knocked-out tooth" }).press("ArrowRight");
    await expect(page.getByRole("heading", { level: 3, name: /Swelling/ })).toBeVisible();
  });
});

test.describe("care accessibility", () => {
  for (const path of ["/care", "/care/check-ups", "/care/emergencies"]) {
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
