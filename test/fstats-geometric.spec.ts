import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "The geometric distribution" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and solution
// number is recomputed in test-unit/fstats-geometric.test.mjs.
const PAGE_PATH = '/courses/further-statistics/geometric.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// P(X > 4) for Geo(0.1); E(X) for Geo(0.05); the smallest number of lottery tickets for a 0.95 chance of a prize
const MORE_THAN = '.q[data-answers="0.6561"]';
const MEAN = '.q[data-answers="20"]';
const HOW_MANY = '.q[data-answers="99"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the geometric page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, MORE_THAN, '0.6561')).toHaveClass(/q-correct/);
    await expect(await answer(page, HOW_MANY, '99')).toHaveClass(/q-correct/);
  });

  test('a power one too small in P(X > x) gets its own message', async ({ page }) => {
    const q = await answer(page, MORE_THAN, '0.729');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('More than 4 needs 4 failures');
  });

  test('counting only the failures gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN, '19');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('mean number of failures');
  });

  test('rounding the number of trials down gets its own message', async ({ page }) => {
    const q = await answer(page, HOW_MANY, '98');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Round up');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A student solves' });
    await q.getByRole('button', { name: /Taking logarithms should have reversed/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('increasing function');
    await q.getByRole('button', { name: /is negative, so dividing by it reverses/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the geometric page is well formed', () => {
  test('its figures are drawn: two trial strips and five bar charts', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="trialStrip"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="trialStrip"] [data-outcome="S"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(5);
    await expect(page.locator('svg.graph-svg[data-figure="trialStrip"] [data-outcome="?"]')).toHaveCount(3);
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
