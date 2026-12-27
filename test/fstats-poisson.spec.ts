import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "The Poisson distribution" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the page fits 320px with no
// sideways scroll, the data table can be reached by keyboard, and the page is accessible light and dark. Every answer,
// wrong value and solution number is recomputed in test-unit/fstats-poisson.test.mjs.
const PAGE_PATH = '/courses/further-statistics/poisson.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// P(X = 2) for Po(3.5); at least one flaw for Po(2.4); lambda from P(X = 0) = 0.04
const FORMULA = '.q[data-answers="0.1850"]';
const AT_LEAST_ONE = '.q[data-answers="0.9093"]';
const LAMBDA_FROM_ZERO = '.q[data-answers="3.219"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the Poisson page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, FORMULA, '0.1850')).toHaveClass(/q-correct/);
  });

  test('leaving out the factorial gets its own message', async ({ page }) => {
    const q = await answer(page, FORMULA, '0.3699');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('division by');
  });

  test('giving the probability of exactly one for "at least one" gets its own message', async ({ page }) => {
    const q = await answer(page, AT_LEAST_ONE, '0.2177');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('exactly one');
  });

  test('a rate written with the wrong sign is not marked right and says why', async ({ page }) => {
    const q = await answer(page, LAMBDA_FROM_ZERO, '-3.219');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('positive');
  });

  test('an answer rounded to a different accuracy is not marked right', async ({ page }) => {
    await expect(await answer(page, FORMULA, '0.18')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'best modelled by a Poisson distribution' });
    await q.getByRole('button', { name: /sixes when a dice is rolled 20 times/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('binomial');
    await q.getByRole('button', { name: /customers who arrive at a shop in a quiet hour/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the Poisson page is well formed', () => {
  test('the data table can be reached by keyboard, and its figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const region = page.locator('div.data-region[role="region"]');
    await expect(region).toHaveCount(1);
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await expect(region).toBeFocused();
    await expect(page.locator('svg.graph-svg[data-figure="eventLine"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(6);
    await expect(page.locator('svg.graph-svg[data-figure="comparisonBars"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="eventRows"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg .mean-mark')).toHaveCount(5);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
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
