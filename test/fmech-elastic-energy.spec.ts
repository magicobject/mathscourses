import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Elastic potential energy" page in a real browser: typed answers are marked as the page promises
// (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page fits 320px
// with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and faded blank is
// recomputed in test-unit/fmech-elastic-energy.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/elastic-energy.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the formula; a fall from the fixed end (slack then taut); the greatest speed; the exam's quadratic root
const ENERGY_FROM_MODULUS = '.q[data-answers="1.25"]';
const LOWEST_FROM_FIXED_END = '.q[data-answers="0.750"]';
const GREATEST_SPEED = '.q[data-answers="6.57"]';
const SLOPE_ROOT = '.q[data-answers="0.0804"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the elastic potential energy page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, ENERGY_FROM_MODULUS, '1.25')).toHaveClass(/q-correct/);
  });

  test('leaving out the half gets its own message', async ({ page }) => {
    const q = await answer(page, ENERGY_FROM_MODULUS, '2.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('half from the area of the triangle');
  });

  test('counting the fall over the stretched part only gets its own message', async ({ page }) => {
    const q = await answer(page, LOWEST_FROM_FIXED_END, '0.25');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('stretched part only');
  });

  test('the speed at the natural length is not the greatest speed', async ({ page }) => {
    const q = await answer(page, GREATEST_SPEED, '6.26');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('still speeding up');
  });

  test('the root that is the starting point is named as such', async ({ page }) => {
    const q = await answer(page, SLOPE_ROOT, '-0.1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('where the particle started');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, GREATEST_SPEED, '6.6')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, GREATEST_SPEED, '6.57')).toHaveClass(/q-correct/);
  });

  test('the half left out of the elastic energy but kept in the kinetic energy is named the right way round', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="320"]', '160');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves the half out of the elastic potential energy but keeps it in the kinetic energy');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Why is it moving fastest at the equilibrium position' });
    await q.getByRole('button', { name: /^Because the string has no tension there/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('tension is zero');
    await q.getByRole('button', { name: /^Above that point the weight/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the elastic potential energy page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="forceGraph"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="springLine"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="energyBars"]')).toHaveCount(1);
    await expect(page.locator('svg[data-figure="springLine"] .zero-level')).toHaveCount(3);
    await expect(page.locator('svg[data-figure="springLine"] .zero-band')).toHaveCount(1);
    await expect(page.locator('svg[data-figure="springLine"] .guide[data-line="natural-length"]')).toHaveCount(3);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('every figure fits inside a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const overflowing = await page.evaluate(() => [...document.querySelectorAll('svg[data-figure]')]
      .filter((svg) => svg.getBoundingClientRect().right > 320 || svg.getBoundingClientRect().left < 0).length);
    expect(overflowing).toBe(0);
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
