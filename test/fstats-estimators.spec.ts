import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "estimating a mean and a variance" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal or a fraction, and a value from a named slip gets its own message), the
// two estimator figures are drawn, the page fits 320px with no sideways scroll and every formula fits, and it is
// accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-estimators.test.mjs.
const PAGE_PATH = '/courses/further-statistics/estimators.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a bias; an unbiased variance estimate; an estimated standard error
const BIAS = '.q[data-answers="-0.6"]';
const VARIANCE_ESTIMATE = '.q[data-answers="14"]';
const STANDARD_ERROR = '.q[data-answers="0.875"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the estimators page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, VARIANCE_ESTIMATE, '14')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, STANDARD_ERROR, '7/8')).toHaveClass(/q-correct/);
    await expect(await answer(page, BIAS, '-0.6')).toHaveClass(/q-correct/);
  });

  test('dividing by n in place of n - 1 gets its own message', async ({ page }) => {
    const q = await answer(page, VARIANCE_ESTIMATE, '12');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('unbiased estimate divides by');
  });

  test('giving s in place of the standard error of the mean gets its own message', async ({ page }) => {
    const q = await answer(page, STANDARD_ERROR, '7');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('spread of single values');
  });

  test('a bias with the wrong sign is wrong, and says why', async ({ page }) => {
    const q = await answer(page, BIAS, '0.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong way round');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ann says' });
    await q.getByRole('button', { name: /^Nothing: dividing by/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('too small');
    await q.getByRole('button', { name: /^She divided by/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the estimators page is well formed', () => {
  test('its figures are drawn: the mean of two tokens, the larger of two, two unbiased estimators, and the two divisors', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const bars = page.locator('svg.graph-svg[data-figure="distributionBars"]');
    await expect(bars).toHaveCount(2);
    for (const kind of ['densityCurve', 'deviations', 'twoDivisors']) await expect(page.locator(`svg.graph-svg[data-figure="${kind}"]`), kind).toHaveCount(1);
    for (const [index, barCount] of [7, 4].entries()) await expect(bars.nth(index).locator('rect[data-x]')).toHaveCount(barCount);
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
