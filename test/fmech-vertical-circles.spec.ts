import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Motion in a vertical circle" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and it is accessible light and dark. Every answer and wrong value is recomputed
// in test-unit/fmech-vertical-circles.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/vertical-circles.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const TOP_FROM_ENERGY = '.q:has-text("length 0.4 metres moves in a vertical circle, with speed 6.5")';
const LOWEST = '.q:has-text("length 0.6 metres passes the lowest")';
const HEIGHT = '.q:has-text("length 1.8 metres goes round")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the vertical circles page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TOP_FROM_ENERGY, '14.2')).toHaveClass(/q-correct/);
  });

  test('the launch speed used at the highest point gets its own message', async ({ page }) => {
    const q = await answer(page, TOP_FROM_ENERGY, '24.0');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('from energy first');
  });

  test('a tension that leaves out the weight at the lowest point says so', async ({ page }) => {
    const q = await answer(page, LOWEST, '13.3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('the resultant');
  });

  test('a height of r cos theta gets its own message', async ({ page }) => {
    const q = await answer(page, HEIGHT, '0.616');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('below the centre');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which of these can push a particle away' });
    await q.getByRole('button', { name: /A light string/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('can only pull');
    await q.getByRole('button', { name: /A light rod/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the vertical circles page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="verticalCircle"]')).toHaveCount(7);
    await expect(page.locator('svg.graph-svg[data-figure="energyBars"]')).toHaveCount(1);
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
