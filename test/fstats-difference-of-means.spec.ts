import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "comparing two means" page in a real browser: typed answers are marked as the page promises (a
// right answer is right as a decimal, and a value from a named slip gets its own message), the figure is drawn (the
// curves of two sample means and of their difference, with the lower tail hatched), the normal table opens, the page fits
// 320px with no sideways scroll and every formula fits, and it is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fstats-difference-of-means.test.mjs.
const PAGE_PATH = '/courses/further-statistics/difference-of-means.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a variance of a difference; a test statistic; a lower limit of an interval
const VARIANCE_OF_DIFFERENCE = '.q[data-answers="2.65"]';
const TEST_STATISTIC = '.q[data-answers="-2.26"]';
const LOWER_LIMIT = '.q[data-answers="1.99"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the difference-of-means page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, VARIANCE_OF_DIFFERENCE, '2.65')).toHaveClass(/q-correct/);
    await expect(await answer(page, TEST_STATISTIC, '-2.26')).toHaveClass(/q-correct/);
    await expect(await answer(page, LOWER_LIMIT, '1.99')).toHaveClass(/q-correct/);
  });

  test('subtracting the variances gets its own message', async ({ page }) => {
    const q = await answer(page, VARIANCE_OF_DIFFERENCE, '-0.15');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('subtracts the variances');
  });

  test('dividing by the variance in place of the standard error gets its own message', async ({ page }) => {
    const q = await answer(page, TEST_STATISTIC, '-1.65');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides by the variance of the difference');
  });

  test('a one-tailed multiple in place of the two-tailed one gets its own message', async ({ page }) => {
    const q = await answer(page, LOWER_LIMIT, '2.33');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('uses 1.645');
  });

  test('a multiple-choice question explains the one-tail slip, then marks the right critical values', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'is made at the 1% level' });
    await q.getByRole('button', { name: /^.2\.326/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('one tail only');
    await q.getByRole('button', { name: /^.2\.576/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the difference-of-means page is well formed', () => {
  test('its figures are drawn and the normal table opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="intervalRows"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-curves="3"]')).toHaveCount(1);
    await expect(page.locator('main .shaded-region')).toHaveCount(1);
    const box = page.locator('details.table-box');
    await expect(box).toHaveCount(1);
    await box.locator('summary').click();
    await expect(box.locator('table')).toBeVisible();
    await expect(box.locator('table')).toContainText('2.5758');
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
