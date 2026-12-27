import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "tests and intervals for variances" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal, and a value from a named slip gets its own message), the two figures are
// drawn (the chi-squared curve with both tails hatched and an F curve), both tables open, the page fits 320px with no sideways
// scroll and every formula fits, and it is accessible light and dark. Every answer, wrong value and solution number is
// recomputed in test-unit/fstats-variance-f-tests.test.mjs.
const PAGE_PATH = '/courses/further-statistics/variance-f-tests.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a chi-squared statistic from a sample; the upper limit of an interval for a variance; an F ratio from two standard deviations
const STATISTIC = '.q[data-answers="18.2"]';
const UPPER_LIMIT = '.q[data-answers="13.1"]';
const F_RATIO = '.q[data-answers="3.41"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the variance-f-tests page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, STATISTIC, '18.2')).toHaveClass(/q-correct/);
    await expect(await answer(page, UPPER_LIMIT, '13.1')).toHaveClass(/q-correct/);
    await expect(await answer(page, F_RATIO, '3.41')).toHaveClass(/q-correct/);
  });

  test('multiplying by the sample size in place of one less gets its own message', async ({ page }) => {
    const q = await answer(page, STATISTIC, '19.72');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiplies by the sample size');
  });

  test('the lower limit in place of the upper one gets its own message', async ({ page }) => {
    const q = await answer(page, UPPER_LIMIT, '2.47');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('That is the lower limit');
  });

  test('the smaller variance in the numerator gets its own message', async ({ page }) => {
    const q = await answer(page, F_RATIO, '0.293');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('smaller variance in the numerator');
  });

  test('a table-read question explains the wrong column, then marks the right value', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'exceed with probability 0.01' });
    await q.getByRole('button', { name: /12\.59/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('5% column');
    await q.getByRole('button', { name: /16\.81/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the variance-f-tests page is well formed', () => {
  test('its figures are drawn and both tables open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="densityCurve"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="intervalRows"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="densityCurve"] g.shaded-region')).toHaveCount(5);
    const boxes = page.locator('details.table-box');
    await expect(boxes).toHaveCount(2);
    await boxes.nth(0).locator('summary').click();
    await expect(boxes.nth(0).locator('table')).toBeVisible();
    await expect(boxes.nth(0).locator('table')).toContainText('16.92');
    await boxes.nth(1).locator('summary').click();
    await expect(boxes.nth(1).locator('table').first()).toBeVisible();
    await expect(boxes.nth(1)).toContainText('3.326');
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

  test('no axe violations, light and dark, at 320px, with both tables open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      for (const summary of await page.locator('details.table-box summary').all()) await summary.click();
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
