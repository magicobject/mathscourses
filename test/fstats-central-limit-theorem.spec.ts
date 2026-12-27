import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "sample mean and central limit theorem" page in a real browser: typed answers are marked as the
// page promises (a right answer is right as a decimal or a fraction, and a value from a named slip gets its own
// message), the four dice figures are drawn, the page fits 320px with no sideways scroll and every formula fits, and it
// is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-central-limit-theorem.test.mjs.
const PAGE_PATH = '/courses/further-statistics/central-limit-theorem.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a variance of a sample mean; a probability for a sample mean; a sample size
const VARIANCE_OF_MEAN = '.q[data-answers="3.75"]';
const PROBABILITY = '.q[data-answers="0.159"]';
const SAMPLE_SIZE = '.q[data-answers="62"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the sample mean page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, VARIANCE_OF_MEAN, '3.75')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, VARIANCE_OF_MEAN, '15/4')).toHaveClass(/q-correct/);
    await expect(await answer(page, PROBABILITY, '0.159')).toHaveClass(/q-correct/);
  });

  test('multiplying the variance by the sample size in place of dividing gets its own message', async ({ page }) => {
    const q = await answer(page, VARIANCE_OF_MEAN, '1500');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiplies');
  });

  test('using the standard deviation of one value for a sample mean gets its own message', async ({ page }) => {
    const q = await answer(page, PROBABILITY, '0.401');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('standard error');
  });

  test('rounding a sample size down gets its own message', async ({ page }) => {
    const q = await answer(page, SAMPLE_SIZE, '61');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('round up');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ann says' });
    await q.getByRole('button', { name: /^Nothing: the standard error is the standard deviation divided by the sample size$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('divisor');
    await q.getByRole('button', { name: /^The standard deviation is divided by the square root of the sample size/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the sample mean page is well formed', () => {
  test('its figures are drawn: the mean of 1, 2, 5 and 30 dice, the same for the repairs, then one loaf and the mean of 4 loaves', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const bars = page.locator('svg.graph-svg[data-figure="distributionBars"]');
    await expect(bars).toHaveCount(8);
    for (const [index, barCount] of [6, 11, 26, 151].entries()) await expect(bars.nth(index).locator('rect[data-x]')).toHaveCount(barCount);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(2);
    await expect(curves.first().locator('.shaded-region')).toHaveCount(1);
    await expect(curves.last().locator('.shaded-region-b')).toHaveCount(1);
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
