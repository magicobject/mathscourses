// The KS2 "Explain the idea" box is spoken only: nothing is typed, saved or stored (owner decision, 24 Dec 2026).
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

const MISSION_PAGES = ['/courses/ks2/y3-place-value.html', '/courses/ks2/y6-ratio.html'];

for (const path of MISSION_PAGES) {
  test(`${path} the Explain the idea box has no place to type, and stores nothing`, async ({ page }) => {
    await openFresh(page, path);
    const box = page.locator('section.explain-idea');
    await expect(box).toHaveCount(1);
    await expect(box.locator('textarea')).toHaveCount(0);
    const check = box.getByRole('button', { name: 'Check my explanation' });
    await expect(check).toBeVisible();
    await expect(box.locator('.explain-model')).toBeHidden();
    await check.click();
    await expect(box.locator('.explain-model')).toBeVisible();
    const ticks = box.locator('.explain-points input[type="checkbox"]');
    expect(await ticks.count()).toBeGreaterThanOrEqual(2);
    const firstLink = box.locator('.explain-points .explain-back').first();
    await expect(firstLink).toBeVisible();
    await ticks.first().check();
    await expect(firstLink).toBeHidden();
    const storedKeys = await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes('notes')));
    expect(storedKeys).toEqual([]);
  });
}
