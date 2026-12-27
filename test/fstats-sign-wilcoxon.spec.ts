import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "sign test and Wilcoxon signed-rank test" page in a real browser: typed answers are marked as
// the page promises (a right answer is right, a value from a named slip gets its own message), the two tables open and
// can be reached by keyboard, the rank line is drawn, the page fits 320px with no sideways scroll, and it is accessible
// light and dark with the tables open. Every answer, wrong value, critical value and solution number is recomputed in
// test-unit/fstats-sign-wilcoxon.test.mjs.
const PAGE_PATH = '/courses/further-statistics/sign-wilcoxon.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const SIGNED_RANK_SUMMARY = 'The table of critical values of the Wilcoxon signed-rank statistic';
const NORMAL_SUMMARY = 'The table of percentage points of the normal distribution';

// W+ from seven differences (ranking the signed values is a slip); the sign test with a zero left out; z with and
// without the continuity correction; T as the smaller sum
const W_PLUS = '.q[data-answers="16"]';
const ZERO_LEFT_OUT = '.q[data-answers="0.0287"]';
const Z_VALUE = '.q[data-answers="-2.08"]';
const SMALLER_SUM = '.q[data-answers="10"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the sign and Wilcoxon page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, W_PLUS, '16')).toHaveClass(/q-correct/);
    await expect(await answer(page, ZERO_LEFT_OUT, '0.0287')).toHaveClass(/q-correct/);
    await expect(await answer(page, Z_VALUE, '-2.08')).toHaveClass(/q-correct/);
    await expect(await answer(page, SMALLER_SUM, '10')).toHaveClass(/q-correct/);
  });

  test('ranking the signed differences gets its own message', async ({ page }) => {
    const q = await answer(page, W_PLUS, '22');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('ranks the signed differences');
  });

  test('keeping a zero difference gets its own message', async ({ page }) => {
    const q = await answer(page, ZERO_LEFT_OUT, '0.0592');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('keeps the zero difference');
  });

  test('leaving out the continuity correction, and taking the larger sum, get their own messages', async ({ page }) => {
    const z = await answer(page, Z_VALUE, '-2.09');
    await expect(z).not.toHaveClass(/q-correct/);
    await expect(z.locator('.q-feedback')).toContainText('continuity correction');
    const t = await answer(page, SMALLER_SUM, '18');
    await expect(t).not.toHaveClass(/q-correct/);
    await expect(t.locator('.q-feedback')).toContainText('the larger sum');
  });

  test('a multiple-choice decision explains the wrong sum, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'has 15 non-zero differences' });
    await q.getByRole('button', { name: /T = 98/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('smaller sum');
    await q.getByRole('button', { name: /^Reject/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the sign and Wilcoxon page is well formed', () => {
  test('the two tables are in closed boxes that open, and their regions can be reached by keyboard', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [summary, label, row, value] of [
      [SIGNED_RANK_SUMMARY, 'Wilcoxon signed-rank critical values', /^8$/, '5'],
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

  test('its figures are drawn: two bar charts, three shapes, and eight batteries, six above 50 hours as dots and two below as squares', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="populationShapes"]')).toHaveCount(1);
    const figure = page.locator('svg.graph-svg[data-figure="rankLine"]');
    await expect(figure).toHaveCount(1);
    await expect(figure.locator('circle.pt[data-group="first"]')).toHaveCount(6);
    await expect(figure.locator('rect.pt-open[data-group="second"]')).toHaveCount(2);
    await expect(figure.locator('[data-x="64"][data-rank="8"]')).toHaveCount(1);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark, with the tables open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: SIGNED_RANK_SUMMARY }).click();
      await page.locator('summary', { hasText: NORMAL_SUMMARY }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('no axe violations, light and dark, at 320px, with the tables open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: SIGNED_RANK_SUMMARY }).click();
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
