import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "confidence intervals for a mean" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal, and a value from a named slip gets its own message), the two figures are
// drawn (twenty intervals with one miss, and the normal curve with its central area), the page fits 320px with no sideways
// scroll and every formula fits, and it is accessible light and dark. Every answer, wrong value and solution number is
// recomputed in test-unit/fstats-confidence-intervals.test.mjs.
const PAGE_PATH = '/courses/further-statistics/confidence-intervals.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a lower limit; a sample size; a number of intervals expected to miss
const LOWER_LIMIT = '.q[data-answers="70.8"]';
const SAMPLE_SIZE = '.q[data-answers="217"]';
const EXPECTED_MISSES = '.q[data-answers="8"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the confidence intervals page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, LOWER_LIMIT, '70.8')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, SAMPLE_SIZE, '217')).toHaveClass(/q-correct/);
    await expect(await answer(page, EXPECTED_MISSES, '8')).toHaveClass(/q-correct/);
  });

  test('leaving out the division by the square root of n gets its own message', async ({ page }) => {
    const q = await answer(page, LOWER_LIMIT, '62.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('in place of the standard error');
  });

  test('using the one-tail value for a two-sided interval gets its own message', async ({ page }) => {
    const q = await answer(page, LOWER_LIMIT, '71');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('2.5% in each tail');
  });

  test('a sample size rounded down is wrong, and says why', async ({ page }) => {
    const q = await answer(page, SAMPLE_SIZE, '216');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('rounds down');
  });

  test('a multiple-choice question explains the probability slip, then marks the right wording', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Dee says' });
    await q.getByRole('button', { name: /^The interval should be wider/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('how the 95% is described');
    await q.getByRole('button', { name: /^The population mean is a fixed number/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the confidence intervals page is well formed', () => {
  test('its figures are drawn: twenty intervals with one miss, the parts of an interval, three levels, two claims, and the normal curve with its central area', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const stack = page.locator('svg.graph-svg[data-figure="intervalStack"]');
    await expect(stack).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="intervalParts"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="intervalRows"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="intervalRows"] line[data-miss="true"]')).toHaveCount(1);
    await expect(stack.locator('line[data-row]')).toHaveCount(20);
    await expect(stack.locator('line[data-miss="true"]')).toHaveCount(1);
    const curve = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curve).toHaveCount(1);
    await expect(curve.locator('.shaded-region')).toHaveCount(1);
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
