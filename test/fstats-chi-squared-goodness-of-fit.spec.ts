import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Chi-squared goodness of fit tests" page in a real browser: typed answers are marked as the
// page promises (a right answer is right, a value from a named slip gets its own message), the chi-squared table opens
// and can be reached by keyboard, the tail curve and the observed-and-expected bars are drawn, the page fits 320px with
// no sideways scroll, and it is accessible light and dark with the table open. Every answer, wrong value, critical value
// and solution number is recomputed in test-unit/fstats-chi-squared-goodness-of-fit.test.mjs.
const PAGE_PATH = '/courses/further-statistics/chi-squared-goodness-of-fit.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// X squared for three classes; the expected frequency of a Poisson "3 or more" class; a binomial p from the mean
const STATISTIC = '.q[data-answers="2.08"]';
const LAST_CLASS = '.q[data-answers="38.23"]';
const BINOMIAL_P = '.q[data-answers="0.3"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the goodness of fit page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, STATISTIC, '2.08')).toHaveClass(/q-correct/);
    await expect(await answer(page, LAST_CLASS, '38.23')).toHaveClass(/q-correct/);
    await expect(await answer(page, BINOMIAL_P, '0.3')).toHaveClass(/q-correct/);
  });

  test('dividing by the observed frequency gets its own message', async ({ page }) => {
    const q = await answer(page, STATISTIC, '2.24');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides each squared gap');
  });

  test('using exactly 3 for the class "3 or more" gets its own message', async ({ page }) => {
    const q = await answer(page, LAST_CLASS, '25.10');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('The class is 3 or more');
  });

  test('taking the mean as the binomial p gets its own message', async ({ page }) => {
    const q = await answer(page, BINOMIAL_P, '1.8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Divide it by');
  });

  test('a multiple-choice question on the degrees of freedom explains a wrong count, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A model is given in full' });
    await q.getByRole('button', { name: '6', exact: true }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('totals agree');
    await q.getByRole('button', { name: '5', exact: true }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the goodness of fit page is well formed', () => {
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
    await expect(region.locator('tbody tr').filter({ has: page.locator('th', { hasText: /^3$/ }) })).toContainText('7.815');
    await expect(region.locator('thead th').nth(7)).toHaveText('5%');
  });

  test('its figures are drawn: the 5% tail hatched at the table\u2019s critical value, and the observed and expected bars', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="densityCurve"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg [data-mark="7.815"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg .shaded-region[data-from="7.815"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="expectedBars"]')).toHaveCount(2);
    const bars = page.locator('svg.graph-svg[data-figure="comparisonBars"]');
    await expect(bars).toHaveCount(2);
    for (const [index, classes] of [6, 5].entries()) {
      await expect(bars.nth(index).locator('rect.stat-bar[data-observed]')).toHaveCount(classes);
      await expect(bars.nth(index).locator('rect.bar-hatch[data-expected]')).toHaveCount(classes);
    }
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
