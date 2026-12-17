import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Toppling and sliding" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fmech-toppling-sliding.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/toppling-sliding.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the toppling angle of a block on a slope (lesson 2), and the push that topples a cupboard (lesson 5)
const TOPPLE_ANGLE = '.q[data-answers="19.8"]';
const TOPPLE_PUSH = '.q[data-answers="48"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the toppling and sliding page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TOPPLE_ANGLE, '19.8')).toHaveClass(/q-correct/);
  });

  test('a tangent turned upside down gets its own message', async ({ page }) => {
    const q = await answer(page, TOPPLE_ANGLE, '70.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('upside down');
  });

  test('leaving the push at the height of the centre of mass gets its own message', async ({ page }) => {
    const q = await answer(page, TOPPLE_PUSH, '80');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('height of the centre of mass');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, TOPPLE_ANGLE, '20')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'with nothing pushing or pulling it' });
    await q.locator('button', { hasText: /At one edge of the base/ }).first().click();
    await expect(q.locator('.q-feedback.oops')).toBeVisible();
    await q.getByRole('button', { name: /Straight below the centre of mass/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the toppling and sliding page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="lamina"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="forceDiagram"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="inclinedPlane"]')).toHaveCount(1);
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
