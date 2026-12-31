import { test, expect } from './support/fixtures';
import { openOptions } from './support/ks1-options';
import { violations } from './support/axe-violations';

// Pip, Dot and Duck beside a step's heading (src/book/ks1/characters.mjs, docs/ks1-recommendations.md R18).
for (const [path, year] of [['/courses/ks1/y1-bonds-10.html', 'Year 1'], ['/courses/ks1/y2-mass.html', 'Year 2']] as const) {
  test(`${path}: a small still character stands beside the story, the lesson and the last step only (${year})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(path);
    const first = page.locator('#step-1 h2 .ks1-who');
    await expect(first).toBeVisible();
    const box = (await first.boundingBox())!;
    expect(Math.round(box.width)).toBe(72);
    await expect(page.getByRole('heading', { level: 2, name: /^Pip / }).first()).toBeVisible();
    await openOptions(page);
    await page.getByRole('button', { name: 'Show the whole page' }).click();
    await expect(page.locator('.ks1-who')).toHaveCount(3);
    await expect(page.locator('[data-step-label="Try it"] .ks1-who')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await violations(page)).toEqual([]);
  });
}
