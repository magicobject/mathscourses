import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Work and power with vectors" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page
// fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fmech-work-power-vectors.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/work-power-vectors.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the trolley in the warm-up; the sizes-multiplied question in lesson 1; the displacement question in lesson 1
const TROLLEY = '.q:has-text("trolley of mass 6 kilograms")';
const SIZES_MULTIPLIED = '.q:has-text("through a displacement (5i + 12j)")';
const POSITIONS = '.q:has-text("position vector (2i + 7j)")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the work and power with vectors page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, and an unsquared speed says what was missed', async ({ page }) => {
    const wrong = await answer(page, TROLLEY, '15');
    await expect(wrong).not.toHaveClass(/q-correct/);
    await expect(wrong.locator('.q-feedback')).toContainText('does not square the speed');
    await expect(await answer(page, TROLLEY, '75')).toHaveClass(/q-correct/);
  });

  test('multiplying the sizes of the force and the displacement gets its own message', async ({ page }) => {
    const q = await answer(page, SIZES_MULTIPLIED, '130');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiplies the size of the force');
    await expect(await answer(page, SIZES_MULTIPLIED, '126')).toHaveClass(/q-correct/);
  });

  test('using the final position as the displacement gets its own message', async ({ page }) => {
    const q = await answer(page, POSITIONS, '21');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('final position as the displacement');
    await expect(await answer(page, POSITIONS, '34')).toHaveClass(/q-correct/);
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, SIZES_MULTIPLIED, '125')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which statement about the work done by a constant force' });
    await q.getByRole('button', { name: /It is a vector/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('has no direction');
    await q.getByRole('button', { name: /single number/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the work and power with vectors page is well formed', () => {
  test('the figures are drawn, and their key names what the arrows are', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"][data-mode="turn"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"] .key-item[data-key="force and displacement"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"] .key-item[data-key="force and velocity"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"] .key-item[data-key="tension and velocity"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="sledge"]')).toHaveCount(1);
  });

  test('the page fits a 320px screen with no sideways scroll, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), scheme).toBeLessThanOrEqual(320);
    }
  });

  test('every label of every figure is inside its picture at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const outside = await page.evaluate(() => [...document.querySelectorAll('svg[data-figure="momentumTriangle"]')].flatMap((svg) => {
      const picture = svg.getBoundingClientRect();
      return [...svg.querySelectorAll('text')]
        .map((t) => ({ text: t.textContent, box: t.getBoundingClientRect() }))
        .filter(({ box }) => box.left < picture.left - 1 || box.right > picture.right + 1 || box.top < picture.top - 1 || box.bottom > picture.bottom + 1)
        .map(({ text }) => text);
    }));
    expect(outside).toEqual([]);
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
