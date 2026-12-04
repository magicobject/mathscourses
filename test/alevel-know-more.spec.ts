import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

// The A-level "I want to know more" panels (docs/extension-plan.md): open, with a puzzle hint and answer showing,
// light and dark, at 320px. Every panel is built by the same renderer, so panels with the most maths in them are enough.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PAGES_WITH_PANELS = ['quadratics', 'polynomials', 'proof-methods'];

for (const topic of PAGES_WITH_PANELS) {
  test(`${topic}: the open panel has no axe violations and no sideways scroll at 320px, light and dark`, async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`/courses/a-level/${topic}.html`);
      const panel = page.locator('details.know-more');
      await panel.locator('summary').first().click();
      if (await panel.locator('.know-more-hint summary').count()) await panel.locator('.know-more-hint summary').first().click();
      await panel.locator('.know-more-answer summary').first().click();
      await expect(panel.locator('.know-more-answer p').first()).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`), scheme).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    }
  });
}

test('opening a panel does not change how many questions a page has', async ({ page }) => {
  await page.goto('/courses/a-level/quadratics.html');
  const before = await page.locator('.q').count();
  await page.locator('details.know-more summary').first().click();
  expect(await page.locator('.q').count()).toBe(before);
  expect(await page.locator('details.know-more .q, details.know-more [data-q]').count()).toBe(0);
});
