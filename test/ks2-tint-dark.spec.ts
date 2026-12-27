import { test, expect } from './support/fixtures';
import { faintText } from './support/faint-text';

// "Tinted page" in Reading options with a dark device: book.css's tint gives cards a fixed cream, under the dark theme's pale ink.
test('/courses/ks2/y3-counting.html: a question stays readable with Tinted page on in the dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/courses/ks2/y3-counting.html');
  await page.evaluate(() => document.documentElement.classList.add('read-tint'));
  const question = page.locator('.q:visible').first();
  await expect(question).toBeVisible();
  expect(await faintText(question)).toEqual([]);
});
