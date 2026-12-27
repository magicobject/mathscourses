import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "Continuous random variables and density functions" page in a real browser: typed answers are
// marked as the page promises (a right answer is right, including the algebraic answers in x in any equivalent form, and
// a value from a named slip gets its own message), the five figures are drawn (the histogram, the density, the hatched
// area, the density in pieces and the mode), the page fits 320px with no sideways scroll and every formula fits, and it
// is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-continuous-random-variables.test.mjs.
const PAGE_PATH = '/courses/further-statistics/continuous-random-variables.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a constant from the area; a probability past the end of the interval; the formula from a sketch; a derivative
const CONSTANT = '.q[data-answers="0.024;3/125"]';
const PAST_END = '.q[data-answers="0.36"]';
const FROM_SKETCH = '.q[data-answers="2x;2*x;x*2"]';
const DERIVATIVE = '.q[data-answers="24x^2-4x^3;-4x^3+24x^2"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the continuous random variables page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, CONSTANT, '0.024')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, CONSTANT, '3/125')).toHaveClass(/q-correct/);
    await expect(await answer(page, PAST_END, '0.36')).toHaveClass(/q-correct/);
  });

  test('a constant that makes the greatest height 1 gets its own message', async ({ page }) => {
    const q = await answer(page, CONSTANT, '0.04');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('greatest height');
  });

  test('integrating past the end of the interval gets its own message', async ({ page }) => {
    const q = await answer(page, PAST_END, '2.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('never be more than 1');
  });

  test('an algebraic answer in x is right in an equivalent form, and a slip gets its own message', async ({ page }) => {
    await expect(await answer(page, FROM_SKETCH, '2*x')).toHaveClass(/q-correct/);
    await page.locator('details.recap').evaluate((box) => { (box as HTMLDetailsElement).open = true; });
    const slip = await answer(page, DERIVATIVE, '24x^2-x^4');
    await expect(slip).not.toHaveClass(/q-correct/);
    await expect(slip.locator('.q-feedback')).toContainText('needs differentiating too');
    await openFresh(page, PAGE_PATH);
    await page.locator('details.recap').evaluate((box) => { (box as HTMLDetailsElement).open = true; });
    await expect(await answer(page, DERIVATIVE, '-4x^3+24x^2')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'How does' });
    await q.getByRole('button', { name: /bigger by/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('height');
    await q.getByRole('button', { name: /^They are equal$/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the continuous random variables page is well formed', () => {
  test('its figures are drawn: a histogram, the density, a hatched area, a density in pieces and a mode', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[aria-labelledby="continuous-random-variables-histogram-t continuous-random-variables-histogram-d"]').locator('rect.stat-bar')).toHaveCount(4);
    await expect(page.locator('svg.graph-svg[data-figure="narrowClasses"]')).toHaveCount(1);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(4);
    await expect(curves.nth(1).locator('.shaded-region[data-from="1"][data-to="3"]')).toHaveCount(1);
    await expect(curves.nth(2).locator('[data-mark="2"]')).toHaveCount(1);
    await expect(curves.nth(3).locator('[data-mark="4"]')).toHaveCount(1);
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

  test('no axe violations, light and dark, at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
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
