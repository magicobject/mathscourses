import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Size and power functions" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal or as an equivalent formula in p, and a value from a named slip gets
// its own message), the figure is drawn (two power curves, solid and dashed), the page fits 320px with no sideways
// scroll and every formula fits, and it is accessible light and dark. Every answer, wrong value and solution number is
// recomputed in test-unit/fstats-power-functions.test.mjs.
const PAGE_PATH = '/courses/further-statistics/power-functions.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a size; a power at a stated value; a power function typed as a formula in p
const SIZE = '.q[data-answers="0.0424"]';
const POWER = '.q[data-answers="0.5834"]';
const POWER_FUNCTION = '.q[data-answers^="6p^5(1-p)+p^6"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the power-functions page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, SIZE, '0.0424')).toHaveClass(/q-correct/);
    await expect(await answer(page, POWER, '0.5834')).toHaveClass(/q-correct/);
  });

  test('a power function in another equivalent form is marked right', async ({ page }) => {
    await expect(await answer(page, POWER_FUNCTION, 'p^5(6-5p)')).toHaveClass(/q-correct/);
  });

  test('a region one count too small gets its own message', async ({ page }) => {
    const q = await answer(page, SIZE, '0.0119');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('one more count');
  });

  test('the power function at the value in H0 gets its own message', async ({ page }) => {
    const q = await answer(page, POWER, '0.0219');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('which is the size');
  });

  test('a power function that leaves out the edge count gets its own message', async ({ page }) => {
    const q = await answer(page, POWER_FUNCTION, '6p^5(1-p)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('includes 6 as well');
  });

  test('a multiple-choice question explains the slip of using the value in H0, then marks the right option', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says:' });
    await q.getByRole('button', { name: /^She worked out/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('arithmetic is right');
    await q.getByRole('button', { name: /^She put in the value in/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the power-functions page is well formed', () => {
  test('its figures are drawn: the critical region under three true values, a rising and a falling power function, then two power curves, one solid and one dashed, with a legend', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(3);
    await expect(curves.first().locator('[data-point-x]')).toHaveCount(4);
    await expect(curves.nth(1).locator('[data-reading-x]')).toHaveCount(1);
    const figure = curves.last();
    await expect(figure).toHaveAttribute('data-curves', '2');
    await expect(figure.locator('[data-legend]')).toHaveCount(2);
  });

  test('the page fits a 320px screen with no sideways scroll, and every formula fits its column, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
      const tooWide = await page.evaluate(() => [...document.querySelectorAll('main math')]
        .filter((m) => m.getBoundingClientRect().width > 288)
        .map((m) => m.getAttribute('alttext')));
      expect(tooWide, scheme).toEqual([]);
    }
  });

  test('no axe violations, light and dark, at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`), scheme).toEqual([]);
    }
  });

  test('the page asks no other website for anything', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!/^(http:\/\/(localhost|127\.0\.0\.1)|data:|blob:)/.test(request.url())) outside.push(request.url()); });
    await page.goto(PAGE_PATH);
    expect(outside).toEqual([]);
  });
});
