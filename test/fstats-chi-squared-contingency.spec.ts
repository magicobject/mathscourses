import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Chi-squared tests for association" page in a real browser: typed answers are marked as the
// page promises (a right answer is right, a value from a named slip gets its own message), the chi-squared table opens
// and can be reached and scrolled by keyboard, the density curves are drawn, the page fits 320px with no sideways scroll,
// and it is accessible light and dark with the table open. Every answer, wrong value, critical value and solution number
// is recomputed in test-unit/fstats-chi-squared-contingency.test.mjs.
const PAGE_PATH = '/courses/further-statistics/chi-squared-contingency.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a contribution (O = 30, E = 24); degrees of freedom for a 4 by 5 table; X squared with Yates' correction
const CONTRIBUTION = '.q[data-answers="1.5"]';
const DEGREES = '.q[data-answers="12"]';
const YATES = '.q[data-answers="7.06"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the chi-squared association page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, CONTRIBUTION, '1.5')).toHaveClass(/q-correct/);
    await expect(await answer(page, DEGREES, '12')).toHaveClass(/q-correct/);
    await expect(await answer(page, YATES, '7.06')).toHaveClass(/q-correct/);
  });

  test('dividing by the observed frequency gets its own message', async ({ page }) => {
    const q = await answer(page, CONTRIBUTION, '1.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides by');
  });

  test('rows times columns for the degrees of freedom gets its own message', async ({ page }) => {
    const q = await answer(page, DEGREES, '20');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('number of cells');
  });

  test('leaving out Yates\u2019 correction gets its own message', async ({ page }) => {
    const q = await answer(page, YATES, '8.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out Yates');
  });

  test('a multiple-choice question that reads the table explains a wrong column, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A test of association has 3 degrees of freedom' });
    await q.getByRole('button', { name: '9.348' }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('2.5% column');
    await q.getByRole('button', { name: '7.815' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the chi-squared association page is well formed', () => {
  test('the chi-squared table is in a closed box that opens, and its region can be reached by keyboard', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const box = page.locator('details', { has: page.locator('summary', { hasText: 'The table of the chi-squared distribution' }) });
    await expect(box).toHaveCount(1);
    await expect(box).not.toHaveAttribute('open', '');
    await box.locator('summary').click();
    const region = box.getByRole('region', { name: 'Chi-squared percentage points' });
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await expect(region).toBeFocused();
    await expect(region.locator('tbody tr').filter({ has: page.locator('th', { hasText: /^4$/ }) })).toContainText('9.488');
    await expect(region.locator('thead th')).toContainText(['\u03bd', '99.5%', '99%', '97.5%', '95%', '90%', '10%', '5%', '2.5%', '1%', '0.5%']);
  });

  test('its two density figures are drawn, with the 5% tail hatched at the table\u2019s critical value', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="densityCurve"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg [data-mark="9.488"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg .shaded-region[data-from="9.488"]')).toHaveCount(1);
  });

  test('lessons 1 to 3 draw the gaps in the table, and the cells that are free to choose', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="comparisonBars"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="freeCells"]')).toHaveCount(2);
  });

  test('lesson 7 draws the nine contributions of the grades table as bars, after its worked example', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const bars = page.locator('svg.graph-svg[data-figure="horizontalBars"]');
    await expect(bars).toHaveCount(1);
    await expect(bars.locator('rect.stat-bar[data-value]')).toHaveCount(9);
    await expect(bars).toHaveAccessibleName(/^The nine contributions to X squared for the grades table, one bar for each cell/);
    const lesson7 = page.locator('section', { has: page.locator('h2', { hasText: '7. Where the association comes from' }) });
    await expect(lesson7.locator('svg[data-figure="horizontalBars"]')).toHaveCount(1);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark, with the table open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: 'The table of the chi-squared distribution' }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('no axe violations, light and dark, at 320px, with the table open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('summary', { hasText: 'The table of the chi-squared distribution' }).click();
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
