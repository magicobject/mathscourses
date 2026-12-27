import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "testing a mean with a large sample" page in a real browser: typed answers are marked as the page
// promises (a right answer is right as a decimal, and a value from a named slip gets its own message), the figure is drawn
// (the normal curve with both tails hatched), the page fits 320px with no sideways scroll and every formula fits, and it
// is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fstats-large-sample-tests.test.mjs.
const PAGE_PATH = '/courses/further-statistics/large-sample-tests.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a test statistic; a two-tailed p-value; a sample size
const TEST_STATISTIC = '.q[data-answers="-2.33"]';
const P_VALUE = '.q[data-answers="0.0209"]';
const SAMPLE_SIZE = '.q[data-answers="62"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the large-sample tests page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TEST_STATISTIC, '-2.33')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, P_VALUE, '0.0209')).toHaveClass(/q-correct/);
    await expect(await answer(page, SAMPLE_SIZE, '62')).toHaveClass(/q-correct/);
  });

  test('dividing by s in place of the estimated standard error gets its own message', async ({ page }) => {
    const q = await answer(page, TEST_STATISTIC, '-0.23');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('spread of single pizzas');
  });

  test('a one-tail p-value for a two-tailed test gets its own message', async ({ page }) => {
    const q = await answer(page, P_VALUE, '0.0104');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('doubles the tail probability');
  });

  test('a sample size rounded down is wrong, and says why', async ({ page }) => {
    const q = await answer(page, SAMPLE_SIZE, '61');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('rounds down');
  });

  test('a multiple-choice question explains the central limit theorem slip, then marks the right wording', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'By the central limit theorem, the population is normal' });
    await q.getByRole('button', { name: /^Nothing, because every population/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('does not become normal');
    await q.getByRole('button', { name: /^The theorem is about the sample mean/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the large-sample tests page is well formed', () => {
  test('its figures are drawn: the critical region, a two-tailed p-value and a lower-tail test', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curve = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curve).toHaveCount(3);
    for (const [index, tails] of [2, 2, 1].entries()) await expect(curve.nth(index).locator('.shaded-region')).toHaveCount(tails);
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
