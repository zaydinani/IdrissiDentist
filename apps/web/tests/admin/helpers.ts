import { createHmac } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";
import { ADMIN_E2E } from "./env";

export { expect };
export type Role = keyof typeof ADMIN_E2E.users;

/** RFC 6238 code for the demo secret, without a dependency. */
export function totp(secretBase32: string, at = Date.now()): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of secretBase32.replace(/=+$/, "").toUpperCase())
    bits += alphabet.indexOf(c).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)));
  const h = createHmac("sha1", key).update(counter).digest();
  const o = h[h.length - 1]! & 0xf;
  const n = ((h[o]! & 0x7f) << 24) | (h[o + 1]! << 16) | (h[o + 2]! << 8) | h[o + 3]!;
  return String(n % 1_000_000).padStart(6, "0");
}

/** Every page sees the same pinned clinic morning as the API. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.clock.setFixedTime(ADMIN_E2E.now);
    await provide(page);
  },
});

/** Fills a field once the page has hydrated: values typed earlier are reset by React. */
async function fillReady(page: Page, selector: string, value: string) {
  await expect(async () => {
    await page.locator(selector).fill(value);
    await expect(page.locator(selector)).toHaveValue(value, { timeout: 500 });
  }).toPass({ timeout: 15_000 });
}

export async function typeCode(page: Page, code: string, submit: RegExp = /verify|vérifier|تحقق/i) {
  const button = page.locator("form").getByRole("button", { name: submit });
  await expect(async () => {
    await page.getByLabel(/^(Digit|Chiffre|الرقم) 1/).click();
    await page.keyboard.type(code);
    await expect(button).toBeEnabled({ timeout: 500 });
  }).toPass({ timeout: 15_000 });
}

/** Password, then the 6-digit code; lands on Today. */
export async function signIn(page: Page, role: Role, locale = "en") {
  await page.goto(`/${locale}/admin/login`);
  await fillReady(page, "#login-email", ADMIN_E2E.users[role]);
  await fillReady(page, "#login-password", ADMIN_E2E.password);
  await page
    .locator("form")
    .getByRole("button", { name: /sign in|se connecter|تسجيل الدخول/i })
    .click();
  await page.waitForURL(`**/${locale}/admin/2fa`);
  await typeCode(page, totp(ADMIN_E2E.totpSecret), /verify|vérifier|تحقق/i);
  await page
    .locator("form")
    .getByRole("button", { name: /verify|vérifier|تحقق/i })
    .click();
  await page.waitForURL(new RegExp(`/${locale}/admin/?$`));
}

export async function expectNoSeriousAxe(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(
    serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
  ).toEqual([]);
}
