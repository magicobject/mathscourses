import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "The negative binomial distribution" page in a real browser: typed answers are marked as the
// page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the
// page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fstats-negative-binomial.test.mjs.
const PAGE_PATH = '/courses/further-statistics/negative-binomial.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// P(X = 5) for NB(3, 0.25); E(X) for NB(6, 0.15); P(X <= 5) for NB(3, 0.55)
const PROBABILITY = '.q[data-answers="0.0527"]';
const MEAN = '.q[data-answers="40"]';
const AT_MOST = '.q[data-answers="0.5931"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the negative binomial page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, PROBABILITY, '0.0527')).toHaveClass(/q-correct/);
    await expect(await answer(page, AT_MOST, '0.5931')).toHaveClass(/q-correct/);
  });

  test('choosing from x instead of x - 1 gets its own message', async ({ page }) => {
    const q = await answer(page, PROBABILITY, '0.0879');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('you choose from the first 4');
  });

  test('counting only the failures in the mean gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN, '34');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('mean number of failures');
  });

  test('r times p as the mean gets its own message', async ({ page }) => {
    const q = await answer(page, MEAN, '0.9');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divided by');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which values can' });
    await q.getByRole('button', { name: /0, 1, 2, 3/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('cannot be less than 6');
    await q.getByRole('button', { name: /6, 7, 8/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the negative binomial page is well formed', () => {
  test('its figures are drawn: two trial strips, two bar charts, the three waits and the three models', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="trialStrip"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="trialStrip"] [data-outcome="S"]')).toHaveCount(4);
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(2);
    for (const kind of ['waits', 'threeModels']) await expect(page.locator(`svg.graph-svg[data-figure="${kind}"]`), kind).toHaveCount(1);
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
