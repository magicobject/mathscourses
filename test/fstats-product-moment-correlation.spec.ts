import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Calculating the product moment correlation coefficient" page in a real browser: typed answers
// are marked as the page promises (a right answer is right, a value from a named slip gets its own message), the table
// of critical values opens and can be reached by keyboard, the three scatter diagrams are drawn (the first with its mean
// lines), the page fits 320px with no sideways scroll, and it is accessible light and dark with the table open. Every
// answer, wrong value, critical value and solution number is recomputed in
// test-unit/fstats-product-moment-correlation.test.mjs.
const PAGE_PATH = '/courses/further-statistics/product-moment-correlation.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const TABLE_SUMMARY = 'The table of critical values of the product moment correlation coefficient';

// S_xy from four pairs; r from a summary of 12 pairs; r after coding with a negative multiplier
const SXY = '.q[data-answers="-15"]';
const R_FROM_SUMMARY = '.q[data-answers="-0.566"]';
const NEGATIVE_CODING = '.q[data-answers="-0.47"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the product moment correlation page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, SXY, '-15')).toHaveClass(/q-correct/);
    await expect(await answer(page, R_FROM_SUMMARY, '-0.566')).toHaveClass(/q-correct/);
    await expect(await answer(page, NEGATIVE_CODING, '-0.47')).toHaveClass(/q-correct/);
  });

  test('not dividing by n in S_xy gets its own message', async ({ page }) => {
    const q = await answer(page, SXY, '-267');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('without dividing it by');
  });

  test('leaving out the square root gets its own message', async ({ page }) => {
    const q = await answer(page, R_FROM_SUMMARY, '-0.00533');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('without the square root');
  });

  test('keeping the sign after a negative multiplier gets its own message', async ({ page }) => {
    const q = await answer(page, NEGATIVE_CODING, '0.47');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('the sign of');
  });

  test('a multiple-choice decision explains the wrong column, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A sample of 12 pairs has' });
    await q.getByRole('button', { name: /critical value is 0\.4973/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('5% column');
    await q.getByRole('button', { name: /Do not reject/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the product moment correlation page is well formed', () => {
  test('the table of critical values is in a closed box that opens, and its region can be reached by keyboard', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const box = page.locator('details', { has: page.locator('summary', { hasText: TABLE_SUMMARY }) });
    await expect(box).toHaveCount(1);
    await expect(box).not.toHaveAttribute('open', '');
    await box.locator('summary').click();
    const region = box.getByRole('region', { name: 'Product moment correlation critical values' });
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await expect(region).toBeFocused();
    await expect(region.locator('tbody tr').filter({ has: page.locator('th', { hasText: /^10$/ }) })).toContainText('0.5494');
  });

  test('its figures are drawn: the six students with their mean lines, an oval and an arch, the U shape and the far point', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const quadrants = page.locator('svg.graph-svg[data-figure="scatterWithGuides"]');
    await expect(quadrants).toHaveCount(1);
    await expect(quadrants.locator('circle.pt')).toHaveCount(6);
    await expect(quadrants.locator('[data-mean-x="5"]')).toHaveCount(1);
    await expect(quadrants.locator('[data-mean-y="55"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="scatter"]')).toHaveCount(4);
    await expect(page.locator('svg.graph-svg circle.pt[data-x="15"][data-y="20"]')).toHaveCount(1);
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
