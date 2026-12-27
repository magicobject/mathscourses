import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "The distribution of a function of a random variable" page in a real browser: typed answers are
// marked as the page promises (a right answer is right as a decimal or a fraction, an algebraic answer in y is right in
// any listed form, and a value from a named slip gets its own message), the two figures of lesson 4 are drawn, the page
// fits 320px with no sideways scroll and every formula fits, and it is accessible light and dark. Every answer, wrong
// value and solution number is recomputed in test-unit/fstats-functions-of-random-variables.test.mjs.
const PAGE_PATH = '/courses/further-statistics/functions-of-random-variables.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a probability through a decreasing function; G(y) as a formula in y; a density of Y as a formula in y
const DECREASING = '.q[data-answers="0.84375;27/32"]';
const FORMULA = '.q[data-answers="(y^2+2y)/48;y^2/48+y/24;y(y+2)/48;(1/48)(y^2+2y)"]';
const DENSITY = '.q[data-answers="(4-y)^3/64"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the functions of random variables page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, as a decimal or a fraction', async ({ page }) => {
    await expect(await answer(page, DECREASING, '0.84375')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, DECREASING, '27/32')).toHaveClass(/q-correct/);
  });

  test('not turning the inequality round gets its own message', async ({ page }) => {
    const q = await answer(page, DECREASING, '0.15625');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('turns round');
  });

  test('an algebraic answer in y is right in an equivalent form, and a slip gets its own message', async ({ page }) => {
    await expect(await answer(page, FORMULA, 'y^2/48+y/24')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    const slip = await answer(page, FORMULA, '(4y^2+2y)/12');
    await expect(slip).not.toHaveClass(/q-correct/);
    await expect(slip.locator('.q-feedback')).toContainText('F(2y)');
  });

  test('a density with the chain rule\'s sign missed gets its own message', async ({ page }) => {
    await expect(await answer(page, DENSITY, '(4-y)^3/64')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    const slip = await answer(page, DENSITY, '-(4-y)^3/64');
    await expect(slip).not.toHaveClass(/q-correct/);
    await expect(slip.locator('.q-feedback')).toContainText('cannot be negative');
  });

  test('a multiple-choice question explains a wrong choice, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'What values can' });
    await q.getByRole('button', { name: /^From 1 to 3$/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('values of X');
    await q.getByRole('button', { name: /^From 3 to 11$/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the functions of random variables page is well formed', () => {
  test('its five figures are drawn: the area and the gap against the side, the densities of the side and the area, then a function read backwards', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = page.locator('svg.graph-svg[data-figure="densityCurve"]');
    await expect(curves).toHaveCount(5);
    for (const index of [2, 3]) await expect(curves.nth(index).locator('.shaded-region')).toHaveCount(1);
    for (const index of [0, 1]) await expect(curves.nth(index).locator('[data-band]')).toHaveCount(2);
  });

  test('the page fits a 320px screen with no sideways scroll, and every formula fits its column, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
      const tooWide = await page.evaluate(() => [...document.querySelectorAll('main math')]
        .filter((m) => m.getBoundingClientRect().width > 288)
        .map((m) => m.getAttribute('alttext')));
      expect(tooWide, scheme).toEqual([]);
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
