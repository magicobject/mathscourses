import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "continuous uniform (rectangular) distribution" page in a real browser: typed answers are
// marked as the page promises (a right answer is right as a decimal or a fraction, and a value from a named slip gets
// its own message), the figure is drawn with its hatched strip, the page fits 320px with no sideways scroll and every
// formula fits, and it is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-continuous-uniform.test.mjs.
const PAGE_PATH = '/courses/further-statistics/continuous-uniform.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a probability as a ratio of widths; a variance; a rounding error's variance
const PROBABILITY = '.q[data-answers="0.375;3/8"]';
const CODED_VARIANCE = '.q[data-answers="27"]';
const ROUNDING_VARIANCE = '.q[data-answers="0.333;1/3"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the continuous uniform page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, PROBABILITY, '0.375')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, PROBABILITY, '3/8')).toHaveClass(/q-correct/);
    await expect(await answer(page, ROUNDING_VARIANCE, '1/3')).toHaveClass(/q-correct/);
  });

  test('dividing by the upper end instead of the width gets its own message', async ({ page }) => {
    const q = await answer(page, PROBABILITY, '0.3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides by');
  });

  test('multiplying the variance by the multiplier, not its square, gets its own message', async ({ page }) => {
    const q = await answer(page, CODED_VARIANCE, '9');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiplier is squared');
  });

  test('the variance of a rounding error taken over a step of 1 gets its own message', async ({ page }) => {
    const q = await answer(page, ROUNDING_VARIANCE, '0.0833');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('width of 1');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ann says' });
    await q.getByRole('button', { name: /^Nothing: a variance is the width divided by 12$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('numerator');
    await q.getByRole('button', { name: /^She has not squared the width/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the continuous uniform page is well formed', () => {
  test('its figures are drawn: the rectangle and its area, two widths, one hatched strip, the ramp of F and a rounding error', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(2);
    for (const kind of ['uniformRectangle', 'uniformWidths', 'roundingError']) await expect(page.locator(`svg.graph-svg[data-figure="${kind}"]`), kind).toHaveCount(1);
    await expect(curves.first().locator('.shaded-region')).toHaveCount(1);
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
