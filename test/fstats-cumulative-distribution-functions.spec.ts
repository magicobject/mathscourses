import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "Cumulative distribution functions, medians and quartiles" page in a real browser: typed answers
// are marked as the page promises (a right answer is right as a decimal or a fraction, including the algebraic answer in x
// in any equivalent form, and a value from a named slip gets its own message), the figure with the density, the cumulative
// function and the median is drawn, the page fits 320px with no sideways scroll and every formula fits, and it is
// accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-cumulative-distribution-functions.test.mjs.
const PAGE_PATH = '/courses/further-statistics/cumulative-distribution-functions.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// F at a value from a density; a quartile with a root outside the interval; F as a formula in x
const F_VALUE = '.q[data-answers="0.512;64/125"]';
const QUARTILE = '.q[data-answers="0.823"]';
const FORMULA = '.q[data-answers="x^5/32;(1/32)x^5;0.03125x^5"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the cumulative distribution functions page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, F_VALUE, '0.512')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, F_VALUE, '64/125')).toHaveClass(/q-correct/);
    await expect(await answer(page, QUARTILE, '0.823')).toHaveClass(/q-correct/);
  });

  test('the density\'s height in place of the area gets its own message', async ({ page }) => {
    const q = await answer(page, F_VALUE, '0.384');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('a height');
  });

  test('a root outside the interval gets its own message', async ({ page }) => {
    const q = await answer(page, QUARTILE, '-1.82');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
  });

  test('an algebraic answer in x is right in an equivalent form, and a slip gets its own message', async ({ page }) => {
    await expect(await answer(page, FORMULA, '(1/32)x^5')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, FORMULA, '0.03125*x^5')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    const slip = await answer(page, FORMULA, '5x^5/32');
    await expect(slip).not.toHaveClass(/q-correct/);
    await expect(slip.locator('.q-feedback')).toContainText('cancels');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'In which piece is the median?' });
    await q.getByRole('button', { name: /^The second piece, after 3$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('already 0.7');
    await q.getByRole('button', { name: /^The first piece, before 3$/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the cumulative distribution functions page is well formed', () => {
  test('its figures are drawn: the area so far twice, the graph of F, a difference of areas, the median, the quartiles, a density in pieces and a jump', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(7);
    await expect(page.locator('svg.graph-svg[data-figure="jumpGraph"]')).toHaveCount(1);
    const median = page.locator('svg.graph-svg[aria-labelledby="cumulative-distribution-functions-median-t cumulative-distribution-functions-median-d"]');
    for (const index of [0, 1]) await expect(curves.nth(index).locator('.shaded-region')).toHaveCount(1);
    await expect(curves.nth(2).locator('[data-reading-x]')).toHaveCount(2);
    await expect(median.locator('path.curve, path.curve-b')).toHaveCount(2);
    await expect(median.locator('[data-mark]')).toHaveCount(1);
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
