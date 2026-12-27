import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Wilcoxon rank-sum test" page in a real browser: typed answers are marked as the page promises
// (a right answer is right, a value from a named slip gets its own message), the two tables open and can be reached by
// keyboard, the rank line is drawn with two marker shapes, the page fits 320px with no sideways scroll, and it is
// accessible light and dark with the tables open. Every answer, wrong value, critical value and solution number is
// recomputed in test-unit/fstats-wilcoxon-rank-sum.test.mjs.
const PAGE_PATH = '/courses/further-statistics/wilcoxon-rank-sum.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const RANK_SUM_SUMMARY = 'The table of critical values of the Wilcoxon rank-sum statistic';
const NORMAL_SUMMARY = 'The table of percentage points of the normal distribution';

// R_m for the crabs (ranking each sample on its own is a slip); R_m for the walnuts (summing the larger sample is a
// slip); z with and without the continuity correction; W as the smaller of R_m and m(m + n + 1) - R_m
const CRABS = '.q[data-answers="12"]';
const WALNUTS = '.q[data-answers="17"]';
const Z_VALUE = '.q[data-answers="-1.75"]';
const SMALLER_OF_TWO = '.q[data-answers="26"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the rank-sum page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, CRABS, '12')).toHaveClass(/q-correct/);
    await expect(await answer(page, WALNUTS, '17')).toHaveClass(/q-correct/);
    await expect(await answer(page, Z_VALUE, '-1.75')).toHaveClass(/q-correct/);
    await expect(await answer(page, SMALLER_OF_TWO, '26')).toHaveClass(/q-correct/);
  });

  test('ranking each sample on its own gets its own message', async ({ page }) => {
    const q = await answer(page, CRABS, '6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Rank all eight widths together');
  });

  test('summing the larger sample gets its own message', async ({ page }) => {
    const q = await answer(page, WALNUTS, '38');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('the larger sample');
  });

  test('leaving out the continuity correction, and not taking the smaller of the two, get their own messages', async ({ page }) => {
    const z = await answer(page, Z_VALUE, '-1.77');
    await expect(z).not.toHaveClass(/q-correct/);
    await expect(z.locator('.q-feedback')).toContainText('continuity correction');
    const w = await answer(page, SMALLER_OF_TWO, '70');
    await expect(w).not.toHaveClass(/q-correct/);
    await expect(w.locator('.q-feedback')).toContainText('the smaller of');
  });

  test('a multiple-choice table read explains the wrong column, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'has m=7, n=9 and W=42' });
    await q.getByRole('button', { name: /critical value 43/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('2.5% one-tail column');
    await q.getByRole('button', { name: /^Do not reject/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the rank-sum page is well formed', () => {
  test('the two tables are in closed boxes that open, and their regions can be reached by keyboard', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [summary, label, row, value] of [
      [RANK_SUM_SUMMARY, 'Wilcoxon rank-sum critical values', /^m = 5, n = 7$/, '21'],
      [NORMAL_SUMMARY, 'Normal percentage points', /^z$/, '1.6449'],
    ] as const) {
      const box = page.locator('details', { has: page.locator('summary', { hasText: summary }) });
      await expect(box).toHaveCount(1);
      await expect(box).not.toHaveAttribute('open', '');
      await box.locator('summary').click();
      const region = box.getByRole('region', { name: label });
      await expect(region).toBeVisible();
      await region.focus();
      await expect(region).toBeFocused();
      await expect(region.locator('tbody tr').filter({ has: page.locator('th', { hasText: row }) })).toContainText(value);
    }
  });

  test('its figures are drawn: the shift, the lowest and highest rank sums, the varnish, and five conkers from tree A as dots and seven from tree B as squares, with no centre line', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="densityCurve"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="lowAndHighRanks"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="rankLine"]')).toHaveCount(2);
    const figure = page.locator('svg.graph-svg[aria-labelledby="wilcoxon-rank-sum-conkers-t wilcoxon-rank-sum-conkers-d"]');
    await expect(figure).toHaveCount(1);
    await expect(figure.locator('circle.pt[data-group="first"]')).toHaveCount(5);
    await expect(figure.locator('rect.pt-open[data-group="second"]')).toHaveCount(7);
    await expect(figure.locator('[data-x="18"][data-rank="12"]')).toHaveCount(1);
    await expect(figure.locator('[data-centre]')).toHaveCount(0);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark, with the tables open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: RANK_SUM_SUMMARY }).click();
      await page.locator('summary', { hasText: NORMAL_SUMMARY }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('no axe violations, light and dark, at 320px, with the tables open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: RANK_SUM_SUMMARY }).click();
      await page.locator('summary', { hasText: NORMAL_SUMMARY }).click();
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
