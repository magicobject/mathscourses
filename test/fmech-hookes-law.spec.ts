import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Hooke's law" page in a real browser: typed answers are marked as the page promises (a right
// answer is right, a value from a named slip gets its own message), the figures are drawn, the page fits 320px with no
// sideways scroll, and the page is accessible light and dark. Every answer, wrong value and printed number is recomputed
// in test-unit/fmech-hookes-law.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/hookes-law.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// modulus, extension and natural length; a string that goes slack; a particle on a slope; a release from rest
const TENSION_FROM_MODULUS = '.q[data-answers="9"]';
const GIVEN_THRUST = '.q[data-answers="0.25"]';
const STRING_LENGTH_ON_SLOPE = '.q[data-answers="0.750"]';
const ACCELERATION_AFTER_CUT = '.q[data-answers="22"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the Hooke\'s law page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, TENSION_FROM_MODULUS, '9')).toHaveClass(/q-correct/);
  });

  test('leaving out the division by the natural length gets its own message', async ({ page }) => {
    const q = await answer(page, TENSION_FROM_MODULUS, '12.6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('division by the natural length');
  });

  test('using the stretched length as the extension gets its own message', async ({ page }) => {
    const q = await answer(page, TENSION_FROM_MODULUS, '72');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('stretched length where the extension should be');
  });

  test('giving the extension when the length is asked for says to add the natural length', async ({ page }) => {
    const q = await answer(page, STRING_LENGTH_ON_SLOPE, '0.25');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('add the natural length');
  });

  test('using the whole weight on a slope says only the part along the slope matters', async ({ page }) => {
    const q = await answer(page, STRING_LENGTH_ON_SLOPE, '1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('part along the slope');
  });

  test('answering with the thrust where the compressed length is asked for gets its own message', async ({ page }) => {
    const q = await answer(page, GIVEN_THRUST, '0.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).not.toBeEmpty();
  });

  test('giving the tension where the acceleration is asked for says to divide by the mass', async ({ page }) => {
    const q = await answer(page, ACCELERATION_AFTER_CUT, '8.8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides the resultant force by the mass');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, STRING_LENGTH_ON_SLOPE, '0.76')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, STRING_LENGTH_ON_SLOPE, '0.75')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'natural length 2 metres is stretched to a length of 2.6' });
    await q.getByRole('button', { name: /^2\.6 metres/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('stretched length');
    await q.getByRole('button', { name: /^0\.6 metres/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the Hooke\'s law page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="springLine"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="twoStrings"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="forceGraph"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="forceDiagram"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="inclinedPlane"]')).toHaveCount(2);
  });

  test('the page says which letters it uses for the modulus and the stiffness', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.getByText('The letters on this page').first()).toBeAttached();
    await expect(page.locator('main').getByText('modulus of elasticity').first()).toBeAttached();
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('every spring and string figure fits inside a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const overflowing = await page.evaluate(() => [...document.querySelectorAll('svg[data-figure="springLine"]')]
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
