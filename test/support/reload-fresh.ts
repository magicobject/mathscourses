// Opens the page again as a new visitor sees it. A plain reload shows each question as it was left (public/js/book-answer-state.mjs),
// so a test that types a second answer to the same question clears this device's saved progress first.
import type { Page } from '@playwright/test';

export async function reloadFresh(page: Page) {
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

/** For a test that opens the same page more than once (light, then dark) and answers the same question each time. */
export async function openFresh(page: Page, path: string) {
  await page.goto(path);
  await reloadFresh(page);
}
