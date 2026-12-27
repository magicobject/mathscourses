import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "Mean and variance of a continuous random variable" page in a real browser: typed answers are
// marked as the page promises (a right answer is right as a decimal or a fraction, and a value from a named slip gets
// its own message), the two figures are drawn with their marked values, the page fits 320px with no sideways scroll and
// every formula fits, and it is accessible light and dark. Every answer, wrong value and solution number is recomputed
// in test-unit/fstats-continuous-mean-variance.test.mjs.
const PAGE_PATH = '/courses/further-statistics/continuous-mean-variance.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a mean as an integral; the mean of 1/X; a standard deviation
const MEAN = '.q[data-answers="2.4;12/5"]';
const MEAN_OF_RECIPROCAL = '.q[data-answers="0.3;3/10"]';
const MEAN_OF_PIECES = '.q[data-answers="2.2;11/5"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the continuous mean and variance page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, MEAN, '2.4')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, MEAN, '12/5')).toHaveClass(/q-correct/);
    await expect(await answer(page, MEAN_OF_PIECES, '2.2')).toHaveClass(/q-correct/);
  });

  test('the middle of the interval in place of the mean gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN, '1.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('middle of the interval');
  });

  test('the mean of 1/X taken as 1/E(X) gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN_OF_RECIPROCAL, '4/15');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('integrates');
  });

  test('the second piece integrated over the wrong limits gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN_OF_PIECES, '2.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('from 0 to 6');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A student finds' });
    await q.getByRole('button', { name: /^The variance is 4$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('6.25');
    await q.getByRole('button', { name: /^There is a mistake, because the variance would be negative$/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the continuous mean and variance page is well formed', () => {
  test('its figures are drawn: the mean as a balance point, a density that folds and one that does not, and the three averages of a skewed density', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(4);
    await expect(curves.nth(0).locator('[data-mark]')).toHaveCount(1);
    await expect(curves.nth(1).locator('[data-mark]')).toHaveCount(1);
    await expect(curves.nth(2).locator('[data-mark]')).toHaveCount(2);
    await expect(curves.nth(3).locator('[data-mark]')).toHaveCount(3);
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
