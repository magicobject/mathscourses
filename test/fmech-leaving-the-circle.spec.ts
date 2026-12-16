import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Complete circles and leaving the circle" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and it is accessible light and dark. Every answer and wrong value is recomputed
// in test-unit/fmech-leaving-the-circle.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/leaving-the-circle.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const STRING_LEAST = '.q:has-text("length 1.5 metres moves")';
const SPHERE = '.q:has-text("radius 3 metres")';
const AFTER = '.q:has-text("2 metres per second at 50")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the leaving the circle page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, STRING_LEAST, '8.57')).toHaveClass(/q-correct/);
  });

  test('the rod condition used for a string gets its own message', async ({ page }) => {
    const q = await answer(page, STRING_LEAST, '7.67');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('enough for a rod');
  });

  test('two thirds quoted for a start that is not from rest says so', async ({ page }) => {
    const q = await answer(page, SPHERE, '48.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('start from rest');
  });

  test('the whole speed used for the greatest height gets its own message', async ({ page }) => {
    const q = await answer(page, AFTER, '0.204');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('vertical part');
  });

  test('the exam string slack point: the sign slip gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="137"]', '43.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong way round');
    await expect(await answer(page, '.q[data-answers="137"]', '137')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'What path does the particle follow next' });
    await q.getByRole('button', { name: /falls straight down/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('does not lose it');
    await q.getByRole('button', { name: /A parabola/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the leaving the circle page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="verticalCircle"]')).toHaveCount(9);
    await expect(page.locator('svg.graph-svg[data-figure="verticalOutcomes"] g.outcome-panel')).toHaveCount(3);
    await expect(page.locator('path[data-path="after-leaving"]')).toHaveCount(4);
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
