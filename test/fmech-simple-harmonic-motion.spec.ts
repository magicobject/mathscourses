import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Simple harmonic motion" page in a real browser: typed answers are marked as the page promises
// (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the page fits 320px
// with no sideways scroll, and it is accessible light and dark. Every answer and wrong value is recomputed in
// test-unit/fmech-simple-harmonic-motion.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/simple-harmonic-motion.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the simple harmonic motion page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('degrees mode gets its own message, then radians are right', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.432"]:has-text("radius 0.8 metres")', '0.800');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('radians');
    await expect(await answer(page, '.q[data-answers="0.432"]:has-text("radius 0.8 metres")', '0.432')).toHaveClass(/q-correct/);
  });

  test('sharing a time out by proportion of distance gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.131"]', '0.196');
    await expect(q.locator('.q-feedback')).toContainText('proportion');
  });

  test('the whole distance taken as the amplitude gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.628"]', '1.26');
    await expect(q.locator('.q-feedback')).toContainText('half');
  });

  test('one of two symmetric points taken as the whole journey says to double it', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.419"]', '0.209');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('double');
  });

  test('the tide measured from the sea bed gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="4.31"]', '2.34');
    await expect(q.locator('.q-feedback')).toContainText('sea bed');
  });

  test('the piston: the whole distance between the ends as the amplitude says so', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="9.05"]', '18.1');
    await expect(q.locator('.q-feedback')).toContainText('half');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Where is the acceleration of an oscillating particle zero?' });
    await q.getByRole('button', { name: /^At each end/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('greatest');
    await q.getByRole('button', { name: /^At the centre/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the simple harmonic motion page is well formed', () => {
  test('the six figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg[data-figure="referenceCircle"]')).toHaveCount(3);
    await expect(page.locator('svg[data-figure="motionGraph"]')).toHaveCount(2);
    await expect(page.locator('svg[data-figure="motionLine"]')).toHaveCount(1);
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
