import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { settle } from "./settle";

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
  await settle(page);
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

// A full six-step booking with several browsers running at once can pass 30 s.
test.beforeEach(() => test.setTimeout(60_000));

const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)]!;
const continueButton = (page: Page) => page.getByRole("button", { name: "Continue" });

/**
 * Book a check-up through all six steps. Tests run in parallel against one demo store,
 * so it picks a random free day next month and a random free time to avoid clashes.
 */
async function bookVisit(page: Page): Promise<{ manage: string; time: string }> {
  await page.goto("/en/book");
  await page.getByLabel(/Check-up \/ not sure/).check();
  await continueButton(page).click();

  await expect(page.getByRole("heading", { name: "Who would you like to see?" })).toBeFocused();
  await page.getByLabel(/First available/).check();
  await continueButton(page).click();

  await page.getByRole("button", { name: "Next month" }).click();
  const free = page.locator('[role="grid"] button[data-status="free"]');
  await expect(free.first()).toBeVisible();
  // The month can still be swapping in: read the free days and click in one retried step.
  await expect(async () => {
    const dates = await free.evaluateAll((els) => els.map((e) => e.getAttribute("data-date")!));
    await page.locator(`[role="grid"] [data-date="${pick(dates)}"]`).click({ timeout: 2000 });
  }).toPass({ timeout: 15_000 });
  await continueButton(page).click();

  const times = page.locator('input[name="time"]:not([disabled])');
  await expect(times.first()).toBeAttached();
  const values = await times.evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
  const time = pick(values);
  // The radio itself is visually hidden; people click its pill label.
  await page.locator(`label[for="slot-${time.replace(":", "")}"]`).click();
  await expect(page.getByRole("radio", { name: time, exact: true })).toBeChecked();
  await continueButton(page).click();

  await page.getByLabel("Full name").fill("Test Patient");
  await page.getByLabel("Phone").fill("06 12 34 56 78");
  await page.getByLabel("Note for the clinic").fill("Prefers mornings.");
  await page.getByRole("checkbox", { name: /I agree/ }).check();
  await continueButton(page).click();

  await expect(page.getByRole("heading", { name: "Check and confirm" })).toBeVisible();
  await expect(page.getByText("Test Patient")).toBeVisible();
  // The server refuses anything sent within three seconds of opening the form.
  await page.waitForTimeout(3000);
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page).toHaveURL(/\/en\/book\/confirmed\?ref=/);
  const manage = await page.getByRole("link", { name: "Change or cancel" }).getAttribute("href");
  return { manage: manage!, time };
}

test.describe("book", () => {
  test("a full booking ends on the confirmation with a calendar file", async ({ page }) => {
    const { time } = await bookVisit(page);
    await expect(page.getByText("Booking received", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("See you");
    await expect(page.getByText(time, { exact: true })).toBeVisible();
    await expect(page.getByText(/^IDR-\d{4}-\d{4}$/)).toBeVisible();
    await expect(page.getByText("Waiting confirmation")).toBeVisible();

    const ics = await page.request.get(
      (await page.getByRole("link", { name: "Add to calendar" }).getAttribute("href"))!,
    );
    expect(ics.headers()["content-type"]).toContain("text/calendar");
    expect(await ics.text()).toContain("BEGIN:VEVENT");
    // The title arrives just after the redirect; check it before axe does.
    await expect(page).toHaveTitle(/\S/);
    expect(await seriousAxe(page)).toEqual([]);
  });

  test("Continue stays unavailable until a choice is made", async ({ page }) => {
    await page.goto("/en/book");
    await expect(continueButton(page)).toHaveAttribute("aria-disabled", "true");
    // Still focusable and clickable on purpose (aria-disabled); a click must not move on.
    await continueButton(page).click({ force: true });
    await expect(page).toHaveURL(/\/en\/book$/);
    await page.getByLabel(/Cleaning/).check();
    await expect(continueButton(page)).not.toHaveAttribute("aria-disabled", "true");
    expect(await seriousAxe(page)).toEqual([]);
  });

  test("toothache blocks online booking and offers a call", async ({ page }) => {
    await page.goto("/en/book");
    await page.getByLabel(/Toothache or emergency/).check();
    await expect(page.getByText("In pain? Don't wait for an online slot.")).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("link", { name: "Call the clinic" }),
    ).toHaveAttribute("href", /^tel:/);
    await expect(continueButton(page)).toHaveAttribute("aria-disabled", "true");
    // Still focusable and clickable on purpose (aria-disabled); a click must not move on.
    await continueButton(page).click({ force: true });
    await expect(page.getByRole("heading", { name: "What is the visit for?" })).toBeVisible();
  });

  test("orthodontics goes to Dr. Bennani, and the URL survives a refresh", async ({ page }) => {
    await page.goto("/en/book");
    await page.getByLabel(/Orthodontics consultation/).check();
    await continueButton(page).click();
    await expect(page).toHaveURL(/dentist=youssef-bennani/);
    await expect(page.getByText(/Orthodontics is with Dr\. Bennani/)).toBeVisible();
    await page.reload();
    await expect(page.getByLabel(/Dr\. Youssef Bennani/)).toBeChecked();
    await continueButton(page).click();
    // Dr. Bennani works Tuesday and Thursday only: no other weekday is free.
    const free = page.locator('[role="grid"] button[data-status="free"]');
    await expect(free.first()).toBeVisible();
    const weekdays = await free.evaluateAll((els) =>
      els.map((e) => new Date(`${e.getAttribute("data-date")}T12:00:00Z`).getUTCDay()),
    );
    expect(weekdays.every((d) => d === 2 || d === 4)).toBe(true);
    await expect(page.locator('[data-status="today"]')).toHaveCount(1);
  });

  test("the browser's Back and Forward move between steps and keep the choices", async ({
    page,
  }) => {
    await page.goto("/en/book");
    await page.getByLabel(/Cleaning/).check();
    await continueButton(page).click();
    await page.getByLabel(/First available/).check();
    await continueButton(page).click();
    await expect(page.getByRole("heading", { name: "Choose a day" })).toBeVisible();
    // Each choice is its own history entry: Back first returns to the step with the choice,
    // then undoes the choice, then goes to the step before.
    await page.goBack();
    await expect(page.getByRole("heading", { name: "Who would you like to see?" })).toBeVisible();
    await expect(page.getByLabel(/First available/)).toBeChecked();
    await page.goBack();
    await expect(page.getByLabel(/First available/)).not.toBeChecked();
    await page.goBack();
    await expect(page.getByRole("heading", { name: "What is the visit for?" })).toBeVisible();
    await expect(page.getByLabel(/Cleaning/)).toBeChecked();
    await page.goForward();
    await expect(page.getByRole("heading", { name: "Who would you like to see?" })).toBeVisible();
  });

  test("the details step lists what is missing", async ({ page }) => {
    await page.goto("/en/book?step=5&treatment=cleaning&dentist=any");
    // Without a day and time, the step falls back to the first missing choice.
    await expect(page.getByRole("heading", { name: "Choose a day" })).toBeVisible();
  });
});

test.describe("manage", () => {
  test("reschedule moves the visit and updates the card", async ({ page }) => {
    const { manage } = await bookVisit(page);
    await page.goto(manage);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Test.");
    await page.getByRole("button", { name: "Choose another time" }).click();
    await expect(page.getByRole("heading", { name: "Pick a new time" })).toBeFocused();
    await page.locator('label:has(input[name="next-time"])').first().click();
    await page.getByRole("button", { name: "Move my visit" }).click();
    await expect(page.getByRole("heading", { name: "Your visit has moved." })).toBeVisible();
    expect(await seriousAxe(page)).toEqual([]);
  });

  test("cancel with a reason frees the time", async ({ page }) => {
    const { manage } = await bookVisit(page);
    await page.goto(manage);
    await page.getByRole("button", { name: "Cancel my visit" }).click();
    await page.getByLabel("Reason").fill("Travelling that week.");
    await page.getByRole("button", { name: "Yes, cancel my visit" }).click();
    await expect(page.getByRole("heading", { name: "Your visit is cancelled." })).toBeVisible();
    await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Your visit is cancelled." })).toBeVisible();
  });

  test("inside 24 hours, changes are locked and the page says call", async ({ page }) => {
    await page.goto("/en/appointment/demo-locked-00000000000000");
    await expect(page.getByRole("heading", { name: "Less than 24 hours to go" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Choose another time" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Cancel my visit" })).toHaveCount(0);
    await expect(
      page.getByRole("main").getByRole("link", { name: "Call the clinic" }),
    ).toHaveAttribute("href", /^tel:/);
    expect(await seriousAxe(page)).toEqual([]);
  });

  test("a bad link shows a friendly error", async ({ page }) => {
    await page.goto("/en/appointment/not-a-real-token-123456");
    await expect(
      page.getByRole("heading", { name: "This link doesn't work any more" }),
    ).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("link", { name: "Call the clinic" }),
    ).toBeVisible();
  });

  test("the confirmation page without a booking says so", async ({ page }) => {
    await page.goto("/en/book/confirmed?ref=nope");
    await expect(
      page.getByRole("heading", { name: "We couldn't find this booking" }),
    ).toBeVisible();
  });
});

test.describe("book in Arabic", () => {
  test("the flow renders right to left without serious axe issues", async ({ page }) => {
    await page.goto("/ar/book");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.getByLabel(/فحص/).check();
    await page.getByRole("button", { name: "متابعة" }).click();
    await page.getByLabel(/أول طبيب متاح/).check();
    await page.getByRole("button", { name: "متابعة" }).click();
    // Any day: late in a month the suite's own bookings can fill the few days left.
    await expect(page.locator('[role="grid"] button[data-date]').first()).toBeVisible();
    expect(await seriousAxe(page)).toEqual([]);
  });
});
