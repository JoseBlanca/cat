/**
 * What the flows and the screens of the gene pages share: bringing every
 * cat of a page near the window, so that the lazy drawing draws it
 * (`docs/specs/apps/genes/page.md`, the design).
 */
import { expect, type Page } from "@playwright/test";

/**
 * Scrolls the page to its end a window at a time, so that every cat comes
 * near the window and is drawn, and waits until none is left undrawn.
 */
export async function drawAll(page: Page): Promise<void> {
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = page.viewportSize()?.height ?? 600;
  for (let top = 0; top <= height; top += step) {
    await page.evaluate((y) => {
      window.scrollTo(0, y);
    }, top);
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            resolve();
          });
        }),
    );
  }
  await expect(page.locator("main figure div[role='img']")).toHaveCount(0);
}
