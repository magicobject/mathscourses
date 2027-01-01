import { test, expect } from './support/fixtures';
import { openOptions } from './support/ks1-options';
import { violations } from './support/axe-violations';

// The KS1 hub (/courses/ks1/): the Calm switch (docs/ks1-design.md section 5) and the hub's accessibility.
// The hub is open and indexed (owner decision, 29 Dec 2026).

test('/courses/ks1/: the hub is axe clean at 320px, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/courses/ks1/');
    expect(await violations(page), scheme).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
  }
});

test('/courses/ks1/: Calm is off by default, switches on with a tap, and is kept after a reload', async ({ page }) => {
  await page.goto('/courses/ks1/');
  await openOptions(page);
  const calmSwitch = page.getByRole('button', { name: /^Calm:/ });
  await expect(calmSwitch).toHaveText('Calm: off');
  await expect(calmSwitch).toHaveAttribute('aria-pressed', 'false');
  const box = await calmSwitch.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(56);
  await calmSwitch.click();
  await expect(calmSwitch).toHaveText('Calm: on');
  await expect(page.locator('html')).toHaveClass(/ks1-calm/);
  await expect(page.getByRole('status').filter({ hasText: 'Calm is on' })).toHaveCount(1);
  await page.reload();
  await openOptions(page);
  await expect(page.getByRole('button', { name: /^Calm:/ })).toHaveText('Calm: on');
  await expect(page.locator('html')).toHaveClass(/ks1-calm/);
});

test('/courses/ks1/: a device that asks for less movement turns Calm on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/courses/ks1/');
  await expect(page.locator('html')).toHaveClass(/ks1-calm/);
  await openOptions(page);
  await expect(page.getByRole('button', { name: /^Calm:/ })).toBeDisabled();
});

test('/courses/ks1/: the hub makes no request to another site', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (/^https?:/.test(request.url()) && new URL(request.url()).hostname !== new URL(page.url() || 'http://localhost').hostname && !/localhost|127\.0\.0\.1/.test(request.url())) outside.push(request.url()); });
  await page.goto('/courses/ks1/');
  expect(outside).toEqual([]);
});
