import type { Page } from "@playwright/test";

/**
 * Waits for one-off entrance animations (rise, fade, draw) to end, so axe measures the colours
 * people actually read, not a word halfway through its fade-in. Loops never end, so they are skipped.
 */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const finite = document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
    await Promise.race([
      Promise.all(finite.map((a) => a.finished.catch(() => undefined))),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
  });
}
