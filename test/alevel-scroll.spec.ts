import { test, expect } from './support/fixtures';
import { testNoSidewaysScroll } from './support/scroll-boxes';
import { ALEVEL_PAGES } from './support/alevel-pages';

testNoSidewaysScroll(ALEVEL_PAGES);

test('/courses/a-level/integration-standard.html: the wide table is reached and scrolled by keyboard', async ({ page }) => {
  await page.goto('/courses/a-level/integration-standard.html');
  const box = page.locator('.scroll-own:has(table)');
  await box.first().focus();
  await expect(box.first()).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => box.first().evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});
