import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Circular motion at constant speed" page in a real browser: typed answers are marked as the
// page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn,
// the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value
// and solution number is recomputed in test-unit/fmech-circular-motion.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/circular-motion.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the bicycle pedal crank in revolutions per minute; the tethered skater with a figure; the coin-style slipping mug
const PEDAL_CRANK = '.q:has-text("pedal crank of a bicycle")';
const SKATER = '.q:has-text("skater of mass 60 kilograms")';
const MUG = '.q:has-text("mug of mass 0.3 kilograms")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the circular motion page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, PEDAL_CRANK, '8.38')).toHaveClass(/q-correct/);
  });

  test('revolutions per minute used as radians per second gets its own message', async ({ page }) => {
    const q = await answer(page, PEDAL_CRANK, '80');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('revolutions per minute');
  });

  test('a tension that leaves out the radius says so', async ({ page }) => {
    const q = await answer(page, SKATER, '375');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out the radius');
    await expect(await answer(page, SKATER, '125')).toHaveClass(/q-correct/);
  });

  test('the square of the angular speed, left unrooted, says to take the root', async ({ page }) => {
    const q = await answer(page, MUG, '29.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('square root');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, PEDAL_CRANK, '8.3')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'In which direction does its acceleration point' });
    await q.getByRole('button', { name: /It is zero, because the speed is constant/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('velocity changes direction');
    await q.getByRole('button', { name: /Towards the centre of the circle/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the circular motion page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="circleFromAbove"]')).toHaveCount(6);
    await expect(page.locator('svg.graph-svg[data-figure="circleFromAbove"][data-angle-swept="40"]')).toHaveCount(1);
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
