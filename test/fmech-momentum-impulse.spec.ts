import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Momentum and impulse in a straight line" page in a real browser: typed answers are marked as
// the page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn,
// the page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value
// and solution number is recomputed in test-unit/fmech-momentum-impulse.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/momentum-impulse.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// a van's momentum; a ball moving left; the average force on a rebound
const VAN_MOMENTUM = '.q[data-answers="18000"]';
const BALL_MOVING_LEFT = '.q[data-answers="-2.8"]';
const BASKETBALL_FORCE = '.q[data-answers="260"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the momentum and impulse page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right', async ({ page }) => {
    await expect(await answer(page, VAN_MOMENTUM, '18000')).toHaveClass(/q-correct/);
  });

  test('dividing instead of multiplying gets its own message', async ({ page }) => {
    const q = await answer(page, VAN_MOMENTUM, '80');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('multiplied by the velocity');
  });

  test('a momentum written without its sign says why the sign matters', async ({ page }) => {
    const q = await answer(page, BALL_MOVING_LEFT, '2.8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('negative');
  });

  test('subtracting the speeds on a rebound gets its own message', async ({ page }) => {
    const q = await answer(page, BASKETBALL_FORCE, '60');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('reverses');
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, BASKETBALL_FORCE, '259')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which of these is a unit of impulse' });
    await q.getByRole('button', { name: /newtons \(N\)/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('unit of force');
    await q.getByRole('button', { name: /newton seconds \(N s\)/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the momentum and impulse page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="collisionLine"]')).toHaveCount(4);
    await expect(page.locator('svg.graph-svg[data-figure="forceDiagram"]')).toHaveCount(1);
    await expect(page.locator('svg.graph-svg[data-figure="forceGraph"]')).toHaveCount(5);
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
