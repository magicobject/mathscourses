import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Simple harmonic motion on springs and strings" page in a real browser: typed answers are marked
// as the page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn,
// the page fits 320px with no sideways scroll, and it is accessible light and dark. Every answer and wrong value is
// recomputed in test-unit/fmech-oscillating-springs.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/oscillating-springs.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the oscillating springs page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the extension at release taken as the amplitude gets its own message, then the right answer is right', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.0780"]', '0.12');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('equilibrium position');
    await expect(await answer(page, '.q[data-answers="0.0780"]', '0.0780')).toHaveClass(/q-correct/);
  });

  test('two springs with their changes given the same sign gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="20"]', '7.07');
    await expect(q.locator('.q-feedback')).toContainText('compressed');
  });

  test('the simple harmonic period used for a slack string gets its own message', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.711"]', '0.531');
    await expect(q.locator('.q-feedback')).toContainText('slack');
  });

  test('the slack time for the way up only says it falls back too', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="0.439"]', '0.219');
    await expect(q.locator('.q-feedback')).toContainText('same time');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'The same spring and particle are then hung from a ceiling' });
    await q.getByRole('button', { name: /^It is longer/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('cancels');
    await q.getByRole('button', { name: /^It stays the same/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the oscillating springs page is well formed', () => {
  test('the five figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg[data-figure="springLine"]')).toHaveCount(2);
    for (const kind of ['twoSprings', 'tableStrings', 'verticalStrings']) await expect(page.locator(`svg[data-figure="${kind}"]`)).toHaveCount(1);
    await expect(page.locator('svg[data-figure="referenceCircle"]')).toHaveCount(1);
    await expect(page.locator('svg[data-figure="motionGraph"]')).toHaveCount(1);
    await expect(page.locator('svg[data-figure="forceDiagram"]')).toHaveCount(1);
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
