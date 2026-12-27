import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Type I and Type II errors, and power" page in a real browser: typed answers are marked as the
// page promises (a right answer is right as a decimal, and a value from a named slip gets its own message), the figures
// are drawn (two bar charts for one Poisson test, and two normal curves with a Type I area and a Type II area hatched
// two ways), the normal table opens, the page fits 320px with no sideways scroll and every formula fits, and it is
// accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-type-errors-power.test.mjs.
const PAGE_PATH = '/courses/further-statistics/type-errors-power.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// an actual level (two tails); a Type II probability; a critical value of a sample mean
const TWO_TAILED_LEVEL = '.q[data-answers="0.0386"]';
const TYPE_II_BINOMIAL = '.q[data-answers="0.5841"]';
const CRITICAL_VALUE = '.q[data-answers="245.89"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the type-errors-power page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TWO_TAILED_LEVEL, '0.0386')).toHaveClass(/q-correct/);
    await expect(await answer(page, TYPE_II_BINOMIAL, '0.5841')).toHaveClass(/q-correct/);
    await expect(await answer(page, CRITICAL_VALUE, '245.89')).toHaveClass(/q-correct/);
  });

  test('one tail of a two-tailed region gets its own message', async ({ page }) => {
    const q = await answer(page, TWO_TAILED_LEVEL, '0.0193');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('one tail only');
  });

  test('the probability of the critical region in place of a Type II error gets its own message', async ({ page }) => {
    const q = await answer(page, TYPE_II_BINOMIAL, '0.4159');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('correct rejection');
  });

  test('using the spread of one box in place of the standard error gets its own message', async ({ page }) => {
    const q = await answer(page, CRITICAL_VALUE, '225.33');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('standard deviation of one tub');
  });

  test('a multiple-choice question explains the 1 minus the level slip, then marks the right option', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'so the probability of a Type II error is 95%' });
    await q.getByRole('button', { name: /^The probability of a Type II error should be 5%/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('probability of a Type I error');
    await q.getByRole('button', { name: /^The probability of a Type II error is worked out for a stated true value/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the type-errors-power page is well formed', () => {
  test('its figures are drawn and the normal table opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg [data-highlight="true"]')).toHaveCount(15);
    const curves = page.locator('svg.graph-svg[data-figure="twoNormalCurves"]');
    await expect(curves).toHaveCount(5);
    await expect(page.locator('svg.graph-svg[data-figure="fourCases"]')).toHaveCount(1);
    await expect(curves.locator('.shaded-region')).toHaveCount(5);
    await expect(curves.locator('.shaded-region-b')).toHaveCount(5);
    await expect(curves.last().locator('[data-span]')).toHaveCount(3);
    const box = page.locator('details.table-box');
    await expect(box).toHaveCount(1);
    await box.locator('summary').click();
    await expect(box.locator('table')).toBeVisible();
    await expect(box.locator('table')).toContainText('1.6449');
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

  test('no axe violations, light and dark, at 320px, with the table open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('details.table-box summary').click();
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
