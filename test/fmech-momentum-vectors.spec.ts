import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Momentum and impulse in two dimensions" page in a real browser: typed answers are marked as
// the page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn,
// the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value
// and solution number is recomputed in test-unit/fmech-momentum-vectors.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/momentum-vectors.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the trolley in the warm-up; the impulse of magnitude 15 in lesson 3; the puck turned up the table in lesson 6
const TROLLEY = '.q:has-text("trolley of mass 2 kilograms")';
const IMPULSE_MAGNITUDE = '.q:has-text("An impulse is (9i")';
const PUCK_TURN = '.q:has-text("puck of mass 2 kilograms slides with velocity 3i")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the momentum vectors page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, and a velocity with the wrong sign says which way the trolley ends up', async ({ page }) => {
    const wrong = await answer(page, TROLLEY, '2');
    await expect(wrong).not.toHaveClass(/q-correct/);
    await expect(wrong.locator('.q-feedback')).toContainText('wrong direction');
    await expect(await answer(page, TROLLEY, '-2')).toHaveClass(/q-correct/);
  });

  test('adding the two components instead of using Pythagoras gets its own message', async ({ page }) => {
    const q = await answer(page, IMPULSE_MAGNITUDE, '21');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('adds the two numbers');
    await expect(await answer(page, IMPULSE_MAGNITUDE, '15')).toHaveClass(/q-correct/);
  });

  test('the direction of the impulse is not the angle turned through, and an answer to 3 significant figures is marked right', async ({ page }) => {
    const q = await answer(page, PUCK_TURN, '90');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('direction of the impulse');
    await expect(await answer(page, PUCK_TURN, '59.0')).toHaveClass(/q-correct/);
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, IMPULSE_MAGNITUDE, '14.9')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which statement about the momentum of a particle is correct' });
    await q.getByRole('button', { name: /same direction as the force/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('A force changes the momentum');
    await q.getByRole('button', { name: /same direction as the velocity/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the momentum vectors page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"]')).toHaveCount(4);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"][data-mode="triangle"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"][data-mode="components"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="momentumTriangle"][data-mode="turn"]')).toHaveCount(2);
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
