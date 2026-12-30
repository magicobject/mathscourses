import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

// The corner finder on the Year 1 shapes mission (public/js/ks1-corners.mjs).
const PAGE = '/courses/ks1/y1-shapes-2d.html';

for (const scheme of ['light', 'dark'] as const) {
  test(`${PAGE}: a child taps each corner, hears the count, and finds a shape with none (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(PAGE);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    const tool = page.locator('[data-manip="corners"]');
    const corner = (n: number) => tool.getByRole('button', { name: `Corner ${n}`, exact: true });
    const status = tool.getByRole('status');
    for (const n of [1, 2, 3, 4]) {
      const box = (await corner(n).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(56);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
    await corner(1).click();
    await expect(status).toHaveText('1.');
    await corner(1).click();
    await expect(corner(1)).toHaveAttribute('aria-pressed', 'false');
    await expect(status).toHaveText('0.');
    for (const n of [1, 2, 3]) await corner(n).click();
    await corner(4).press('Enter');
    await expect(status).toHaveText('That is all 4 corners.');
    expect(await violations(page)).toEqual([]);
    const next = tool.getByRole('button', { name: 'New shape' });
    await next.click();
    await expect(corner(4)).toHaveCount(0);
    await expect(status).toHaveText('');
    await next.click();
    await next.click();
    await expect(status).toHaveText('No corners here.');
    await expect(tool.locator('.ks1-corner')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await violations(page)).toEqual([]);
  });
}
