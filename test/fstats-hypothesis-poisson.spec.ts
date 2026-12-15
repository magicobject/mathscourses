import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Hypothesis tests with the Poisson distribution" page in a real browser: typed answers are
// marked as the page promises (a right answer is right, a value from a named slip gets its own message), the hatched
// figures are drawn, the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every
// answer, wrong value and solution number is recomputed in test-unit/fstats-hypothesis-poisson.test.mjs.
const PAGE_PATH = '/courses/further-statistics/hypothesis-poisson.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// an upper-tail p-value for Po(3) and 7; the mean over 5 hours at 1.5 an hour; a lower critical value for Po(9)
const UPPER_TAIL = '.q[data-answers="0.0335"]';
const SCALED_MEAN = '.q[data-answers="7.5"]';
const CRITICAL = '.q[data-answers="3"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the Poisson tests page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, UPPER_TAIL, '0.0335')).toHaveClass(/q-correct/);
    await expect(await answer(page, CRITICAL, '3')).toHaveClass(/q-correct/);
  });

  test('an upper tail that leaves out the observed value gets its own message', async ({ page }) => {
    const q = await answer(page, UPPER_TAIL, '0.0119');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out 7 itself');
  });

  test('a mean not scaled to the interval gets its own message', async ({ page }) => {
    const q = await answer(page, SCALED_MEAN, '1.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('mean for one hour');
  });

  test('a critical value one out gets its own message', async ({ page }) => {
    const q = await answer(page, CRITICAL, '4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('cannot be in the critical region');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'In a two-tailed test at the 5% level, the observed value is above the mean' });
    await q.getByRole('button', { name: /because 0.038 is less than 0.05/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('half the level');
    await q.getByRole('button', { name: /because 0.038 is more than 0.025/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the Poisson tests page is well formed', () => {
  test('its three bar charts are drawn, with their tails hatched', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg [data-highlight="true"]')).toHaveCount(18);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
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
