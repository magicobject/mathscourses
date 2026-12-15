import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "The uniform and binomial distributions" page in a real browser: typed answers are marked as
// the page promises (a right answer is right, a value from a named slip gets its own message), the page fits 320px with
// no sideways scroll, the data table can be reached by keyboard, and the page is accessible light and dark. Every answer,
// wrong value and solution number is recomputed in test-unit/fstats-discrete-uniform-binomial.test.mjs.
const PAGE_PATH = '/courses/further-statistics/discrete-uniform-binomial.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// Var(X) for the uniform on 1 to 7; Var(X) for B(45, 0.2); n from p = 0.15 and Var(X) = 5.1
const UNIFORM_VARIANCE = '.q[data-answers="4"]';
const BINOMIAL_VARIANCE = '.q[data-answers="7.2"]';
const N_FROM_VARIANCE = '.q[data-answers="40"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the uniform and binomial page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, UNIFORM_VARIANCE, '4')).toHaveClass(/q-correct/);
    await expect(await answer(page, BINOMIAL_VARIANCE, '7.2')).toHaveClass(/q-correct/);
  });

  test('squaring k - 1 instead of taking 1 from k squared gets its own message', async ({ page }) => {
    const q = await answer(page, UNIFORM_VARIANCE, '3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('square first');
  });

  test('working np(1 - p) as np - p gets its own message', async ({ page }) => {
    const q = await answer(page, BINOMIAL_VARIANCE, '8.8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('The formula multiplies');
  });

  test('dividing the variance by p only gets its own message', async ({ page }) => {
    const q = await answer(page, N_FROM_VARIANCE, '34');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides by');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which of these variables has a discrete uniform distribution?' });
    await q.getByRole('button', { name: /number of heads when two fair coins are tossed/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('two ways');
    await q.getByRole('button', { name: /fair ten-sided dice/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the uniform and binomial page is well formed', () => {
  test('the data table can be reached by keyboard, and its figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const region = page.locator('div.data-region[role="region"]');
    await expect(region).toHaveCount(1);
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await expect(region).toBeFocused();
    await expect(page.locator('svg.graph-svg[data-figure="distributionBars"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg .mean-mark')).toHaveCount(1);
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
