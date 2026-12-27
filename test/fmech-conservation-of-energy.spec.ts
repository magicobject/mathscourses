import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Potential energy and conservation of energy" page in a real browser: typed answers are marked
// as the page promises (a right answer is right, a value from a named slip gets its own message), the figures are
// drawn, the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong
// value and solution number is recomputed in test-unit/fmech-conservation-of-energy.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/conservation-of-energy.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a potential energy; a negative change; a speed on a rough ramp; a speed on a rough slope with a coefficient of friction
const TRAY_ENERGY = '.q[data-answers="11.8"]';
const PARACHUTIST_CHANGE = '.q[data-answers="-206000"]';
const CRATE_ON_RAMP = '.q[data-answers="4.64"]';
const BLOCK_WITH_FRICTION = '.q[data-answers="5.07"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the potential energy and conservation of energy page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TRAY_ENERGY, '11.8')).toHaveClass(/q-correct/);
  });

  test('leaving out g in a potential energy gets its own message', async ({ page }) => {
    const q = await answer(page, TRAY_ENERGY, '1.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out');
  });

  test('a fall written without its sign says why the sign matters', async ({ page }) => {
    const q = await answer(page, PARACHUTIST_CHANGE, '206000');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
  });

  test('leaving friction out of the energy equation gets its own message', async ({ page }) => {
    const q = await answer(page, CRATE_ON_RAMP, '7');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out the friction');
  });

  test('using the weight as the normal reaction on a slope gets its own message', async ({ page }) => {
    const q = await answer(page, BLOCK_WITH_FRICTION, '4.63');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('normal reaction');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, TRAY_ENERGY, '11.7')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, TRAY_ENERGY, '11.76')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Two stones of different masses' });
    await q.getByRole('button', { name: /The heavier stone is faster/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('cancel');
    await q.getByRole('button', { name: /They reach the ground at the same speed/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the potential energy and conservation of energy page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="forceDiagram"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="pendulum"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="inclinedPlane"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="energyBars"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="sacks"]')).toHaveCount(1);
  });

  test('the weight-down-a-slope box links to the A-level Mechanics pages', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const box = page.locator('.key', { hasText: 'Just enough of weight down a slope and friction' });
    await expect(box.getByRole('link', { name: 'Inclined planes' })).toHaveAttribute('href', '../a-level-mechanics/inclined-planes.html');
    await expect(box.getByRole('link', { name: 'Friction' })).toHaveAttribute('href', '../a-level-mechanics/friction.html');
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
