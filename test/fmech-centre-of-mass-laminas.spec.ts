import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Centre of mass of laminas" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fmech-centre-of-mass-laminas.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/centre-of-mass-laminas.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a built-up lamina of two rectangles; the centre of mass of a lamina with a hole, with a sign
const TWO_RECTANGLES = '.q[data-answers="3.375"]';
const LEFT_OF_ORIGIN = '.q[data-answers="-0.375"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the centre of mass of laminas page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TWO_RECTANGLES, '3.375')).toHaveClass(/q-correct/);
  });

  test('taking the plain mean of the two centres gets its own message', async ({ page }) => {
    const q = await answer(page, TWO_RECTANGLES, '3.75');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('different areas');
  });

  test('a coordinate written without its sign says why the sign matters', async ({ page }) => {
    const q = await answer(page, LEFT_OF_ORIGIN, '0.375');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('sign');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, TWO_RECTANGLES, '3.4')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Where is the centre of mass of a uniform triangular lamina' });
    await q.locator('button', { hasText: /halfway between the vertex/ }).first().click();
    await expect(q.locator('.q-feedback.oops')).toBeVisible();
    await q.getByRole('button', { name: /two thirds of the way from the vertex/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the centre of mass of laminas page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="lamina"]')).toHaveCount(6);
    await expect(page.locator('svg.graph-svg[data-figure="sector"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="fold"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="squareWithHole"]')).toHaveCount(1);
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
