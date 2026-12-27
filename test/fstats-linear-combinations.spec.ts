import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "combining random variables" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal or a fraction, and a value from a named slip gets its own message),
// both figures are drawn, the page fits 320px with no sideways scroll and every formula fits, and it is accessible
// light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-linear-combinations.test.mjs.
const PAGE_PATH = '/courses/further-statistics/linear-combinations.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a mean; a variance of a multiple; a probability for a sum of two normal variables
const MEAN = '.q[data-answers="19.5"]';
const VARIANCE_OF_MULTIPLE = '.q[data-answers="80"]';
const PROBABILITY = '.q[data-answers="0.885"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the combining random variables page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, MEAN, '19.5')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, MEAN, '39/2')).toHaveClass(/q-correct/);
    await expect(await answer(page, PROBABILITY, '0.885')).toHaveClass(/q-correct/);
  });

  test('multiplying the means in place of adding them gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN, '90');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('added');
  });

  test('not squaring the multiplier in a variance gets its own message', async ({ page }) => {
    const q = await answer(page, VARIANCE_OF_MULTIPLE, '16');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('squared');
  });

  test('adding the standard deviations for a sum of normal variables gets its own message', async ({ page }) => {
    const q = await answer(page, PROBABILITY, '0.804');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('standard deviations');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ann says' });
    await q.getByRole('button', { name: /^Nothing: the variance of a difference is the difference of the variances$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('negative');
    await q.getByRole('button', { name: /^The variances add, even for a difference/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the combining random variables page is well formed', () => {
  test('its figures are drawn: the total of two dice, double one die, three normal curves, the bolt and the triangle of standard deviations', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const bars = page.locator('svg.graph-svg[data-figure="distributionBars"]');
    await expect(bars).toHaveCount(2);
    for (const [index, barCount] of [11, 6].entries()) await expect(bars.nth(index).locator('rect[data-x]')).toHaveCount(barCount);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="spreadTriangle"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[aria-labelledby="linear-combinations-difference-t linear-combinations-difference-d"]')).toHaveAttribute('data-curves', '3');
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
