import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Hanging and resting bodies" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fmech-suspended-bodies.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/suspended-bodies.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the angle of a rectangle's edge with the vertical when it hangs from a corner (lesson 3), and the slope question (lesson 5)
const EDGE_ANGLE = '.q[data-answers="33.7"]';
const TIPPING_ANGLE = '.q[data-answers="29.4"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the hanging and resting bodies page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, EDGE_ANGLE, '33.7')).toHaveClass(/q-correct/);
  });

  test('a tangent turned upside down gets its own message', async ({ page }) => {
    const q = await answer(page, EDGE_ANGLE, '56.3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('upside down');
  });

  test('using the whole base for the tipping angle gets its own message', async ({ page }) => {
    const q = await answer(page, TIPPING_ANGLE, '48.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('whole width');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, EDGE_ANGLE, '34')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Where does the weight of a uniform lamina act?' });
    await q.locator('button', { hasText: /nearest corner/ }).first().click();
    await expect(q.locator('.q-feedback.oops')).toBeVisible();
    await q.getByRole('button', { name: /through its centre of mass/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the hanging and resting bodies page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="lamina"]')).toHaveCount(6);
    await expect(page.locator('svg.graph-svg[data-figure="hangingPanels"]')).toHaveCount(3);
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
