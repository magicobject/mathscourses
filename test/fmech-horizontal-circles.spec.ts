import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Mechanics "Horizontal circles" page in a real browser: typed answers are marked as the page promises (a
// right answer is right, a value from a named slip gets its own message), the side views are drawn, the page fits
// 320px with no sideways scroll, and it is accessible light and dark. Every answer and wrong value is recomputed in
// test-unit/fmech-horizontal-circles.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/horizontal-circles.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const CONKER = '.q:has-text("conker of mass 0.05")';
const STRING_LENGTH_AS_RADIUS = '.q:has-text("string 0.9 metres long moves as a conical pendulum")';
const SLOWEST = '.q:has-text("radius 40 metres is banked at 35 degrees")';
const SWING_RIDE = '.q:has-text("swing ride")';
const FADED_LEAST_SPEED = '.worked.faded:has-text("radius 48 m is banked at 25 degrees")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the horizontal circles page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, and resolving along the string gets its own message', async ({ page }) => {
    const q = await answer(page, CONKER, '0.444');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('as on a slope');
    await expect(await answer(page, CONKER, '0.541')).toHaveClass(/q-correct/);
  });

  test('the string length used as the radius says so', async ({ page }) => {
    const q = await answer(page, STRING_LENGTH_AS_RADIUS, '3.60');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('string length as the radius');
  });

  test('the swing ride: the right answer, and using only the reach of the chain says so', async ({ page }) => {
    const q = await answer(page, SWING_RIDE, '4.60');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('only the horizontal reach');
    await expect(await answer(page, SWING_RIDE, '6.46')).toHaveClass(/q-correct/);
  });

  test('the faded least-speed example accepts both the rounded and the unrounded squared speed', async ({ page }) => {
    for (const typedAnswer of ['115', '114.58', '114.78']) {
      await openFresh(page, PAGE_PATH);
      const box = page.locator(FADED_LEAST_SPEED);
      const inputs = box.locator('.blank-input');
      await inputs.nth(0).fill('0.244');
      await inputs.nth(1).fill(typedAnswer);
      await inputs.nth(2).fill('10.7');
      await box.getByRole('button', { name: 'Check' }).click();
      await expect(box.locator('.blank-status'), typedAnswer).toHaveClass(/blank-ok/);
    }
  });

  test('friction the wrong way at the least speed says so', async ({ page }) => {
    const q = await answer(page, SLOWEST, '22.3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('acts up the slope');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A conical pendulum is made to turn faster and faster' });
    await q.getByRole('button', { name: /It becomes horizontal/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('vertical part');
    await q.getByRole('button', { name: /closer to horizontal, but never reaches it/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the horizontal circles page is well formed', () => {
  test('the side views and the views from above are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="conicalPendulum"]')).toHaveCount(10);
    await expect(page.locator('svg.graph-svg[data-figure="circleFromAbove"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="circleFromAbove"] text:text-is("C")')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="circleFromAbove"] text:text-is("O")')).toHaveCount(0);
    await expect(page.locator('svg.graph-svg[data-figure="conicalPendulum"][data-variant="banked"]')).toHaveCount(3);
  });

  test('the page fits a 320px screen with no sideways scroll, and has no axe violations, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`), scheme).toEqual([]);
    }
  });
});
