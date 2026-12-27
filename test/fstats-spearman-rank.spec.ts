import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Spearman's rank correlation coefficient" page in a real browser: typed answers are marked as
// the page promises (a right answer is right, a value from a named slip gets its own message), the table of critical
// values opens and can be reached by keyboard, the two scatter diagrams are drawn, the page fits 320px with no sideways
// scroll, and it is accessible light and dark with the table open. Every answer, wrong value, critical value and
// solution number is recomputed in test-unit/fstats-spearman-rank.test.mjs.
const PAGE_PATH = '/courses/further-statistics/spearman-rank.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const TABLE_SUMMARY = 'The table of critical values of Spearman\u2019s rank correlation coefficient';

// r_s from a sum of squares (the denominator slips); r_s with no 1 minus; r_s as the product moment coefficient of tied ranks
const DENOMINATOR = '.q[data-answers="0.2"]';
const NINE_ITEMS = '.q[data-answers="0.567"]';
const TIED = '.q[data-answers="0.718"]';
// a pair of tied values in the lesson 3 check and in the Edexcel exam question
const TIE_OF_THIRTY = '.q[data-answers="6.5"]';
const SHARED_PAIR = '.q[data-answers="5.5"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the Spearman page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, DENOMINATOR, '0.2')).toHaveClass(/q-correct/);
    await expect(await answer(page, NINE_ITEMS, '0.567')).toHaveClass(/q-correct/);
    await expect(await answer(page, TIED, '0.718')).toHaveClass(/q-correct/);
  });

  test('a wrong denominator gets its own message', async ({ page }) => {
    const q = await answer(page, DENOMINATOR, '-4.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('in the denominator');
  });

  test('leaving out the 1 minus gets its own message', async ({ page }) => {
    const q = await answer(page, NINE_ITEMS, '0.433');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out the 1 minus');
  });

  test('the short formula with tied ranks gets its own message', async ({ page }) => {
    const q = await answer(page, TIED, '0.725');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('short formula');
  });

  test('a shared rank is marked right, and the first of the places gets its own message', async ({ page }) => {
    await expect(await answer(page, SHARED_PAIR, '5.5')).toHaveClass(/q-correct/);
    const q = await answer(page, TIE_OF_THIRTY, '6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('first of their places');
  });

  test('a multiple-choice decision explains the wrong column, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'test of association (two tails)' });
    await q.getByRole('button', { name: /critical value is 0\.8333/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('1% one-tail column');
    await q.getByRole('button', { name: /Reject/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the Spearman page is well formed', () => {
  test('the table of critical values is in a closed box that opens, and its region can be reached by keyboard', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const box = page.locator('details', { has: page.locator('summary', { hasText: TABLE_SUMMARY }) });
    await expect(box).toHaveCount(1);
    await expect(box).not.toHaveAttribute('open', '');
    await box.locator('summary').click();
    const region = box.getByRole('region', { name: 'Spearman rank correlation critical values' });
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await expect(region).toBeFocused();
    await expect(region.locator('tbody tr').filter({ has: page.locator('th', { hasText: /^7$/ }) })).toContainText('0.7143');
  });

  test('its figures are drawn: the race and the tied values, the judges\u2019 ranks, and the rising curve with its ranks', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const scatters = page.locator('svg.graph-svg[data-figure="scatter"]');
    await expect(scatters).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="valuesToRanks"]')).toHaveCount(2);
    await expect(scatters.nth(0).locator('circle.pt')).toHaveCount(7);
    await expect(scatters.nth(1).locator('circle.pt')).toHaveCount(6);
    await expect(scatters.nth(2).locator('circle.pt')).toHaveCount(6);
    await expect(page.locator('svg.graph-svg circle.pt[data-x="5"][data-y="96"]')).toHaveCount(1);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark, with the table open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: TABLE_SUMMARY }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('no axe violations, light and dark, at 320px, with the table open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: TABLE_SUMMARY }).click();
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
