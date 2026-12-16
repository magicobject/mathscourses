import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Newton's law of gravitation" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and it is accessible light and dark. Every answer and wrong value is recomputed in
// test-unit/fmech-gravitation.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/gravitation.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the gravitation page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the height used as the distance from the centre gets its own message, then the right answer is right', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="1.57"]', '4.36');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('centre');
    await expect(await answer(page, '.q[data-answers="1.57"]', '1.57')).toHaveClass(/q-correct/);
  });

  test('constant g all the way up gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="6260"]', '4280');
    await expect(q.locator('.q-feedback')).toContainText('weaker');
  });

  test('the constant without the mass: the force given for the acceleration says so', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.8"]:has-text("3 kg body")', '2.4');
    await expect(q.locator('.q-feedback')).toContainText('force');
  });

  test('the height used as a distance in the 30 kg question, and the number of radii not squared, get their own messages', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="18.4"]', '32.7');
    await expect(q.locator('.q-feedback')).toContainText('height');
    await answer(page, '.q[data-answers="18.4"]', '73.5');
    await expect(q.locator('.q-feedback')).toContainText('square');
  });

  test('the escape speed without the 2 says the 2 is missing', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="10400"]', '7370');
    await expect(q.locator('.q-feedback')).toContainText('2 is missing');
  });

  test('mgh for a large height gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="50.2"]', '62.7');
    await expect(q.locator('.q-feedback')).toContainText('constant');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A rocket of twice the mass' });
    await q.getByRole('button', { name: /^It is greater/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('acceleration is the same');
    await q.getByRole('button', { name: /^It is the same/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the gravitation page is well formed', () => {
  test('the four figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg[data-figure="planetLine"]')).toHaveCount(2);
    await expect(page.locator('svg[data-figure="forceGraph"]')).toHaveCount(1);
    await expect(page.locator('svg[data-figure="circleFromAbove"]')).toHaveCount(1);
  });

  test('every figure label stays inside its picture at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const outside = await page.evaluate(() => [...document.querySelectorAll('svg.graph-svg')].flatMap((svg) => {
      const box = svg.getBoundingClientRect();
      return [...svg.querySelectorAll('text')].filter((t) => {
        const r = t.getBoundingClientRect();
        return r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1);
      }).map((t) => `${svg.getAttribute('data-figure')}: ${t.textContent}`);
    }));
    expect(outside).toEqual([]);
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
