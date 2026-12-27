import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Work and kinetic energy" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the
// page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fmech-work-kinetic-energy.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/work-kinetic-energy.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// work by a force along the motion; a force at an angle; a negative work; kinetic energy of a bullet
const SLEDGE_WORK = '.q[data-answers="324"]';
const CART_WORK = '.q[data-answers="193"]';
const LIFT_WEIGHT_WORK = '.q[data-answers="-58800"]';
const BULLET_ENERGY = '.q[data-answers="960"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the work and kinetic energy page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, SLEDGE_WORK, '324')).toHaveClass(/q-correct/);
  });

  test('dividing the force by the distance gets its own message', async ({ page }) => {
    const q = await answer(page, SLEDGE_WORK, '4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiplied by the distance');
  });

  test('using the sine for the part along the ground gets its own message', async ({ page }) => {
    const q = await answer(page, CART_WORK, '275');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('cosine');
  });

  test('a negative work written without its sign says why the sign matters', async ({ page }) => {
    const q = await answer(page, LIFT_WEIGHT_WORK, '58800');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
  });

  test('grams used as kilograms in a kinetic energy get their own message', async ({ page }) => {
    const q = await answer(page, BULLET_ENERGY, '960000');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('grams');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, SLEDGE_WORK, '323')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'holds a bag of shopping still' });
    await q.getByRole('button', { name: /A lot, because the person is pushing up/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('point of application moves');
    await q.getByRole('button', { name: /None, because the bag does not move/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the work and kinetic energy page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="forceDiagram"]')).toHaveCount(8);
    await expect(page.locator('svg.graph-svg[data-figure="energyBars"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="angleWithVertical"]')).toHaveCount(1);
  });

  test('the resolving-forces box links to the A-level Mechanics page', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('.key', { hasText: 'Just enough of resolving forces' }).getByRole('link', { name: 'Resolving forces' })).toHaveAttribute('href', '../a-level-mechanics/resolving-forces.html');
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
