import { test, expect } from '@playwright/test';
test('/games/word-search.html: tip stays above puzzle code line', async ({ page }) => {
  await page.goto('/games/word-search.html');
  const items = page.locator('.ws-words li');
  const n = await items.count();
  for (const i of [0, Math.floor(n / 2), n - 1]) {
    const li = items.nth(i);
    await li.hover();
    const tip = li.locator('.ws-tip');
    await expect(tip).toBeVisible();
    const box = (await tip.boundingBox())!;
    const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y)!; return !!e.closest('.ws-tip'); }, [box.x + 10, box.y + box.height - 6]);
    expect(hit).toBe(true);
    const before = (await items.nth(0).boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 10);
    await expect(tip).toBeVisible();
    const after = (await items.nth(0).boundingBox())!;
    expect(after.y).toBe(before.y);
  }
});
