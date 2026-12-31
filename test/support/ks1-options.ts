import type { Page } from '@playwright/test';

/** A mission keeps Calm, Play, Reading options and "Show the whole page" behind its Options button: open it if it is shut.
 *  Does nothing on a page with no such button (the hub, the preview pages already open). */
export async function openOptions(page: Page): Promise<void> {
  const options = page.locator('.ks1-options-switch[aria-expanded="false"]');
  if (await options.count()) await options.click();
}
