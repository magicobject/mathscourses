import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Statistics "Least squares regression lines" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the four figures are drawn (the
// residuals to the line, the residual plot, the decoded line and both lines through the mean point), the page fits
// 320px with no sideways scroll, and it is accessible light and dark. Every answer, wrong value and solution number is
// recomputed in test-unit/fstats-regression.test.mjs.
const PAGE_PATH = '/courses/further-statistics/regression.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the gradient of y on x from three sums; a residual; a from a coded summary
const GRADIENT = '.q[data-answers="-0.7"]';
const RESIDUAL = '.q[data-answers="2.9"]';
const CODED_A = '.q[data-answers="77.6"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the regression page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, GRADIENT, '-0.7')).toHaveClass(/q-correct/);
    await expect(await answer(page, RESIDUAL, '2.9')).toHaveClass(/q-correct/);
    await expect(await answer(page, CODED_A, '77.6')).toHaveClass(/q-correct/);
  });

  test('dividing by S_yy for the gradient of y on x gets its own message', async ({ page }) => {
    const q = await answer(page, GRADIENT, '-0.875');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides by');
  });

  test('a slip that is not exact gets its message however the student rounds it', async ({ page }) => {
    for (const typed of ['0.382', '0.38', '0.38202', '34/89']) {
      const q = await answer(page, '.q[data-answers="1.7"]', typed);
      await expect(q).not.toHaveClass(/q-correct/);
      await expect(q.locator('.q-feedback')).toContainText('divides by');
    }
  });

  test('a residual the wrong way round gets its own message', async ({ page }) => {
    const q = await answer(page, RESIDUAL, '-2.9');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('observed minus predicted');
  });

  test('a decoded line that misses a term gets its own message', async ({ page }) => {
    const q = await answer(page, CODED_A, '101.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'One student missed test 1' });
    await q.getByRole('button', { name: /rearranged to give/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('wrong distances');
    await q.getByRole('button', { name: /^The regression line of x on y$/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the regression page is well formed', () => {
  test('its figures are drawn: squares on the distances to two lines, a line past its data, residuals, residual plots, a decoded line and both lines', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const guided = page.locator('svg.graph-svg[data-figure="scatterWithGuides"]');
    await expect(guided).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="squaresOnDistances"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="regressionRange"]')).toHaveCount(1);
    await expect(guided.nth(1).locator('line.line-x-on-y')).toHaveCount(1);
    await expect(guided.nth(1).locator('[data-mean-point="170,168"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="scatter"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg circle.pt[data-x="8"][data-y="-4.6"]')).toHaveCount(1);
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
