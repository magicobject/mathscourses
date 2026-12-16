import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Motion under a variable force: resistance and terminal speed" page in a real browser: typed
// answers are marked as the page promises (a right answer is right, a value from a named slip gets its own message), the
// force diagrams and graphs are drawn (rising and falling side by side), the page fits 320px with no sideways scroll,
// and it is accessible light and dark. Every answer and wrong value is recomputed in
// test-unit/fmech-resisted-motion.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/resisted-motion.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const STONE = '.q[data-answers="4.80"]';
const THROWN = '.q[data-answers="-22.6"]';
const DROPPED = '.q[data-answers="20.5"]';
const CAR = '.q[data-answers="5.75"]';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the resisted motion page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('an acceleration to 3 significant figures is marked right', async ({ page }) => {
    await expect(await answer(page, STONE, '4.80')).toHaveClass(/q-correct/);
  });

  test('leaving out the weight gets its own message', async ({ page }) => {
    const q = await answer(page, STONE, '-5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out the weight');
  });

  test('the resistance with the wrong sign on the way up gets its own message', async ({ page }) => {
    const q = await answer(page, THROWN, '3.00');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('plus sign');
    await expect(await answer(page, THROWN, '-22.6')).toHaveClass(/q-correct/);
  });

  test('using the up equation for the way down gets its own message', async ({ page }) => {
    const q = await answer(page, DROPPED, '29.3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('equation for the way up');
  });

  test('a lost half in the constant-power exam question gets its own message', async ({ page }) => {
    const q = await answer(page, CAR, '11.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('loses a half');
    await expect(await answer(page, CAR, '5.75')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'the terminal speed is where the speed is zero' });
    await q.getByRole('button', { name: /^Nothing: putting/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('starting acceleration');
    await q.getByRole('button', { name: /is where the acceleration is zero/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the resisted motion page is well formed', () => {
  test('the seven force diagrams and three graphs are drawn, rising and falling side by side', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg[data-figure="forceDiagram"]')).toHaveCount(7);
    await expect(page.locator('svg.graph-svg[data-figure="motionGraph"]')).toHaveCount(3);
    await expect(page.locator('.flip-grid .flip-side svg[data-figure="forceDiagram"]')).toHaveCount(2);
  });

  test('every figure label stays inside its picture at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const outside = await page.evaluate(() => [...document.querySelectorAll('figure svg')].flatMap((svg) => {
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
