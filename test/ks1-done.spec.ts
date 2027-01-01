import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

// Finished missions are remembered on the device only (public/js/ks1-done.mjs; owner decision, 31 Dec 2026).
for (const scheme of ['light', 'dark'] as const) {
  test(`/courses/ks1/: a finished mission is marked Done, the next lesson is offered, and Start again clears it (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/courses/ks1/');
    await expect(page.locator('.ks1-done')).toHaveCount(0);
    await page.evaluate(() => localStorage.setItem('mc-ks1-done-v1', JSON.stringify(['y1-welcome'])));
    await page.reload();
    await expect(page.locator('.ks1-card[data-mission="y1-welcome"] .ks1-done')).toHaveText('Done');
    await expect(page.locator('.ks1-next-lesson')).toHaveText(/^Next lesson: /);
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Start again' }).click();
    await page.getByRole('button', { name: 'Yes, start again' }).click();
    await expect(page.locator('.ks1-done')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('mc-ks1-done-v1'))).toBeNull();
  });
}
