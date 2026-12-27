import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "paired and two-sample t-tests" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal, and a value from a named slip gets its own message), the figure is drawn
// (the pianists' scores before and after, one row each), the t table opens, the page fits 320px with no sideways scroll and
// every formula fits, and it is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-paired-pooled-t.test.mjs.
const PAGE_PATH = '/courses/further-statistics/paired-pooled-t.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a pooled variance; a paired test statistic; a lower limit of a pooled interval
const POOLED_VARIANCE = '.q[data-answers="6.1"]';
const TEST_STATISTIC = '.q[data-answers="2.46;2.45"]';
const LOWER_LIMIT = '.q[data-answers="0.204;0.203"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the paired-pooled-t page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, POOLED_VARIANCE, '6.1')).toHaveClass(/q-correct/);
    await expect(await answer(page, TEST_STATISTIC, '2.46')).toHaveClass(/q-correct/);
    await expect(await answer(page, LOWER_LIMIT, '0.204')).toHaveClass(/q-correct/);
  });

  test('a plain average of the two variances gets its own message', async ({ page }) => {
    const q = await answer(page, POOLED_VARIANCE, '6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('plain average');
  });

  test('one less than the number of pairs under the square root gets its own message', async ({ page }) => {
    const q = await answer(page, TEST_STATISTIC, '2.37');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('one less than the number of pairs');
  });

  test('the one-tail column in place of the two-tailed one gets its own message', async ({ page }) => {
    const q = await answer(page, LOWER_LIMIT, '0.574');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('column 0.05, for one tail');
  });

  test('a table-read question explains the wrong column, then marks the right t value', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A 99% confidence interval for' });
    await q.getByRole('button', { name: /2\.681/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('column 0.01');
    await q.getByRole('button', { name: /3\.055/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the paired-pooled-t page is well formed', () => {
  test('its figures are drawn and the t table opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="pairedDots"][data-pairs="8"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="pairedDots"][data-pairs="8"] line[data-pair]')).toHaveCount(8);
    await expect(page.locator('svg.graph-svg[data-figure="pairedDots"][data-pairs="5"] line[data-pair]')).toHaveCount(5);
    await expect(page.locator('svg.graph-svg[data-figure="eventRows"] [data-event-row]')).toHaveCount(10);
    const box = page.locator('details.table-box');
    await expect(box).toHaveCount(1);
    await box.locator('summary').click();
    await expect(box.locator('table')).toBeVisible();
    await expect(box.locator('table')).toContainText('2.306');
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
