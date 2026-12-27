import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Rigid bodies in equilibrium" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and solution
// number is recomputed in test-unit/fmech-rigid-body-equilibrium.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/rigid-body-equilibrium.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the push of the wall on a ladder at 70 degrees (lesson 3), and how far a person can climb (lesson 5)
const WALL_PUSH = '.q[data-answers="54.6"]';
const CLIMB = '.q[data-answers="2.16"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the rigid bodies in equilibrium page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, WALL_PUSH, '54.6')).toHaveClass(/q-correct/);
  });

  test('sine and cosine swapped in the moment arms gets its own message', async ({ page }) => {
    const q = await answer(page, WALL_PUSH, '412');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('swaps the sine and the cosine');
  });

  test('the distance along the ladder used as the arm gets its own message', async ({ page }) => {
    const q = await answer(page, CLIMB, '1.296');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('distance along the ladder');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, WALL_PUSH, '55')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'In which direction does the friction at its foot act?' });
    await q.locator('button', { hasText: /away from the wall/ }).first().click();
    await expect(q.locator('.q-feedback.oops')).toBeVisible();
    await q.getByRole('button', { name: /^Horizontally, towards the wall/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the rigid bodies in equilibrium page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="ladder"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="rod"]')).toHaveCount(6);
    await expect(page.locator('svg.graph-svg[data-figure="plank"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="hingeForce"]')).toHaveCount(1);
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
