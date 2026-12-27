import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "t-distribution: small samples" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal, and a value from a named slip gets its own message), the figures are
// drawn (the normal against two t curves, and the hatched upper tail), the t table opens, the page fits 320px with no
// sideways scroll and every formula fits, and it is accessible light and dark. Every answer, wrong value and solution
// number is recomputed in test-unit/fstats-t-tests.test.mjs.
const PAGE_PATH = '/courses/further-statistics/t-tests.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a test statistic; a lower limit of a t interval; s worked back from an interval
const TEST_STATISTIC = '.q[data-answers="-2.08"]';
const LOWER_LIMIT = '.q[data-answers="46.5"]';
const BACK_TO_S = '.q[data-answers="1.32"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the t-tests page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TEST_STATISTIC, '-2.08')).toHaveClass(/q-correct/);
    await expect(await answer(page, LOWER_LIMIT, '46.5')).toHaveClass(/q-correct/);
    await expect(await answer(page, BACK_TO_S, '1.32')).toHaveClass(/q-correct/);
  });

  test('dividing by s in place of the standard error gets its own message', async ({ page }) => {
    const q = await answer(page, TEST_STATISTIC, '-0.79');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('spread of single trips');
  });

  test('a z value in place of a t value gets its own message', async ({ page }) => {
    const q = await answer(page, LOWER_LIMIT, '46.73');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('1.96 from the normal table');
  });

  test('leaving out the square root of n when working back to s gets its own message', async ({ page }) => {
    const q = await answer(page, BACK_TO_S, '0.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out the square root');
  });

  test('a multiple-choice question explains the degrees-of-freedom slip, then marks the right row', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'my sample has 10 values, so I used the row 10' });
    await q.getByRole('button', { name: /^The row depends on/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('picks the column');
    await q.getByRole('button', { name: /^The degrees of freedom are/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the t-tests page is well formed', () => {
  test('its figures are drawn and the t table opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(4);
    await expect(page.locator('svg.graph-svg[data-figure="decisionTree"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-curves="3"]')).toHaveCount(1);
    await expect(page.locator('main .shaded-region')).toHaveCount(4);
    const box = page.locator('details.table-box');
    await expect(box).toHaveCount(1);
    await box.locator('summary').click();
    await expect(box.locator('table')).toBeVisible();
    await expect(box.locator('table')).toContainText('2.365');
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
