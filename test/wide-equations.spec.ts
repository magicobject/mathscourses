// A display equation wider than the screen becomes a scrollable region, and every region needs its own name
// (axe's landmark-unique rule): public/js/book.mjs numbers them in page order.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES_WITH_WIDE_EQUATIONS = ['/courses/a-level/area-between-curves.html', '/courses/a-level/exp-modelling.html', '/courses/a-level/trapezium-rule.html'];

for (const path of PAGES_WITH_WIDE_EQUATIONS) {
  for (const width of [320, 1280]) {
    test(`${path} at ${width}px: every wide equation region has its own name`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const names = await page.locator('.eq[role="region"]').evaluateAll((regions) => regions.map((region) => region.getAttribute('aria-label')));
      expect(new Set(names).size, names.join(' | ')).toBe(names.length);
      const results = await new AxeBuilder({ page }).withRules(['landmark-unique']).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}
