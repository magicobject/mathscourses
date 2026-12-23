import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { reloadFresh } from './support/reload-fresh';

// The Further Mechanics "Collisions in a line: conservation of momentum" page in a real browser: typed answers are
// marked as the page promises (a right answer is right, a value from a named slip gets its own message), the figures
// are drawn, the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer,
// wrong value and solution number is recomputed in test-unit/fmech-conservation-of-momentum.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/conservation-of-momentum.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the bowling ball and skittle; the toboggans that collide head-on; the ball-throwing machine's recoil in the exam
const BOWLING_BALL = '.q:has-text("bowling ball of mass 6 kilograms")';
const TOBOGGANS = '.q:has-text("Toboggan A, of mass 4 kilograms")';
const MACHINE_RECOIL = '.q:has-text("velocity of the machine immediately after firing")';
const HAMMER_SPEED = '.q:has-text("speed of the hammer immediately before it hits the pile")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the conservation of momentum page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, BOWLING_BALL, '7')).toHaveClass(/q-correct/);
  });

  test('giving the skittle all the ball’s momentum gets its own message', async ({ page }) => {
    const q = await answer(page, BOWLING_BALL, '16');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('still moving');
  });

  test('a velocity with the wrong sign says which way the particle moves', async ({ page }) => {
    const q = await answer(page, TOBOGGANS, '1.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong sign');
    await expect(await answer(page, TOBOGGANS, '-1.5')).toHaveClass(/q-correct/);
  });

  test('a recoil written without its sign says the machine moves the other way', async ({ page }) => {
    const q = await answer(page, MACHINE_RECOIL, '0.1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('opposite');
    await expect(await answer(page, MACHINE_RECOIL, '-0.1')).toHaveClass(/q-correct/);
  });

  test('an answer to 3 significant figures is right written as 7.00 or as 7', async ({ page }) => {
    await expect(await answer(page, HAMMER_SPEED, '7.00')).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await expect(await answer(page, HAMMER_SPEED, '7')).toHaveClass(/q-correct/);
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, BOWLING_BALL, '6.9')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which statement about their impulses is correct' });
    await q.getByRole('button', { name: /heavier particle receives the larger impulse/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('equal and opposite');
    await q.getByRole('button', { name: /Equal in size and opposite in direction/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the conservation of momentum page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="collisionLine"]')).toHaveCount(9);
    await expect(page.locator('svg.graph-svg[data-figure="collisionLine"][data-rows="before,during,after"]')).toHaveCount(1);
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
