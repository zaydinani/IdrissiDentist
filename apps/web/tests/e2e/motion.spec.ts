import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "idrissi-consent", value: "analytics:0", url: baseURL! }]);
  await context.addInitScript(() => sessionStorage.setItem("idrissi-intro", "1"));
});

test.describe("motion", () => {
  test("arches lean while scrolling, then straighten", async ({ page }) => {
    await page.goto("/en/team");
    // Scroll in small steps, like a real flick (touch emulation has no mouse wheel).
    await page.evaluate(async () => {
      for (let i = 0; i < 12; i++) {
        window.scrollBy(0, 70);
        await new Promise((r) => requestAnimationFrame(r));
      }
    });
    await expect
      .poll(() =>
        page
          .locator("[data-arch]")
          .evaluateAll((els) =>
            els.some((el) => (el as HTMLElement).style.getPropertyValue("--lean") !== ""),
          ),
      )
      .toBe(true);
    await expect
      .poll(
        () =>
          page
            .locator("[data-arch]")
            .evaluateAll((els) =>
              els.every((el) => (el as HTMLElement).style.getPropertyValue("--lean") === ""),
            ),
        { timeout: 5000 },
      )
      .toBe(true);
  });

  test("arches wiggle in with a stagger along a row", async ({ page }) => {
    await page.goto("/en/team");
    const arches = page.locator("[data-arch][data-reveal='wiggle']");
    await expect(arches.first()).toHaveAttribute("data-inview", "true");
    // Arches that arrived together got consecutive stagger steps.
    const steps = await arches.evaluateAll((els) =>
      els
        .filter((el) => el.getAttribute("data-inview") === "true")
        .map((el) => (el as HTMLElement).style.getPropertyValue("--reveal-stagger")),
    );
    expect(steps.filter(Boolean).length).toBeGreaterThan(1);
  });

  test("headlines rise line by line, the clay word last", async ({ page }) => {
    await page.goto("/en");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveAttribute("data-reveal", "lines");
    const order = await h1
      .locator("[data-line]")
      .evaluateAll((els) =>
        els.map((el) => Number((el as HTMLElement).style.getPropertyValue("--line"))),
      );
    const accent = await h1
      .locator("em[data-line]")
      .evaluate((el) => Number((el as HTMLElement).style.getPropertyValue("--line")));
    expect(accent).toBe(Math.max(...order));
  });

  test("numbers count up to their real value", async ({ page }) => {
    await page.goto("/en");
    const since = page.locator("[data-count='2019']").first();
    await since.scrollIntoViewIfNeeded();
    await expect(since).toHaveText("2019", { timeout: 5000 });
    // Screen readers get the final value straight away.
    await expect(page.getByText("2019", { exact: true }).last()).toBeAttached();
  });

  test("no more than two loops run at once, none off-screen", async ({ page }) => {
    await page.goto("/en");
    await page.waitForTimeout(600);
    const running = await page
      .locator("[data-loop]:not([data-loop-paused])")
      .evaluateAll((els) => els.length);
    expect(running).toBeLessThanOrEqual(2);
    // The footer edge breathes only once the footer is on screen.
    const footerEdge = page.locator("footer [data-loop='edge']");
    await expect(footerEdge).toHaveAttribute("data-loop-paused", "");
    await footerEdge.scrollIntoViewIfNeeded();
    await expect(footerEdge).not.toHaveAttribute("data-loop-paused", "");
  });

  test("the live opening status replaces the static hours line", async ({ page }) => {
    await page.goto("/en/clinic");
    const status = page.locator("[role='status']").first();
    await expect(status).toBeAttached();
    const text = await page.locator("main").innerText();
    expect(text).toMatch(/Open|Closed|Opens|Back at|Closing soon/);
  });

  test("the 404 smile is the same line, upside down", async ({ page }) => {
    await page.goto("/en/does-not-exist");
    const smile = page
      .locator("main [aria-hidden='true']")
      .filter({ has: page.locator("svg") })
      .first();
    await expect(smile).toBeVisible();
  });

  test("long pages show the reading-progress smile", async ({ page }) => {
    await page.goto("/en/legal");
    await expect(page.locator("main svg[preserveAspectRatio='none']").first()).toBeAttached();
  });

  test("scroll-to-top arch stays at the bottom of the screen and goes back up", async ({
    page,
  }) => {
    await page.goto("/en/faq");
    const top = page.getByRole("link", { name: "Back to top" });
    await expect(top).toBeHidden();
    await page.mouse.wheel(0, 1600);
    await expect(top).toBeVisible();
    const box = await top.boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport && box.y + box.height).toBeLessThanOrEqual(viewport?.height ?? 0);
    await top.click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 4000 }).toBeLessThan(5);
  });
});

test("contact button opens Call and WhatsApp", async ({ page }) => {
  await page.goto("/en/clinic");
  const button = page.getByRole("button", { name: "Contact us" });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "WhatsApp" }).last()).toBeVisible();
  await expect(page.getByRole("link", { name: "Call the clinic" }).last()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("team list: the marker moves to the chosen name and the photo changes", async ({ page }) => {
  await page.goto("/en");
  const khadija = page.getByRole("button", { name: /Khadija/ });
  await khadija.scrollIntoViewIfNeeded();
  await khadija.click();
  await expect(khadija).toHaveAttribute("aria-pressed", "true");
  const marker = page.locator("[class*='teamSwitcherMarker']");
  await expect
    .poll(async () => {
      const [m, row] = await Promise.all([marker.boundingBox(), khadija.boundingBox()]);
      return m && row ? Math.abs(m.y - row.y) : 999;
    })
    .toBeLessThan(3);
  await expect(page.locator("#team-detail")).toContainText("Khadija");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("everything is shown at once, nothing animates or loops", async ({ page }) => {
    await page.goto("/en");
    const hidden = await page
      .locator("[data-reveal]")
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
    expect(hidden).toBe(0);
    const running = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => a.playState === "running" && a instanceof CSSAnimation).length,
    );
    expect(running).toBe(0);
    // Scrolling never tilts an arch.
    await page.evaluate(() => window.scrollBy(0, 1200));
    await page.waitForTimeout(100);
    const leaning = await page
      .locator("[data-arch]")
      .evaluateAll(
        (els) => els.filter((el) => (el as HTMLElement).style.getPropertyValue("--lean")).length,
      );
    expect(leaning).toBe(0);
  });

  test("no custom cursor", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("html")).not.toHaveAttribute("data-cursor", "");
  });
});

test.describe("kit switch", () => {
  test("the reduce-motion switch turns motion off for the session", async ({ page }) => {
    await page.goto("/en/kit");
    await expect(page.getByRole("switch", { name: "Reduce motion" })).not.toBeChecked();
    await page.getByText("Reduce motion", { exact: true }).click();
    await page.waitForLoadState("load");
    await expect(page.getByRole("switch", { name: "Reduce motion" })).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "");
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "");
  });
});
