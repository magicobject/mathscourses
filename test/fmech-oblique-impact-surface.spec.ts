import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Oblique impact with a smooth surface" page in a real browser: typed answers are marked as the
// page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the
// page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fmech-oblique-impact-surface.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/oblique-impact-surface.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// e times the whole speed in lesson 3; angle in equals angle out in lesson 5; the angle from the normal in lesson 5
const WHOLE_SPEED = '.q:has-text("at 12 metres per second, with its path at 30 degrees")';
const ANGLE_RULE = '.q:has-text("path at 48 degrees to the floor")';
const FROM_NORMAL = '.q:has-text("20 degrees to the normal")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the oblique impact page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('e applied to the whole speed gets its own message, and the right answer is marked right', async ({ page }) => {
    const wrong = await answer(page, WHOLE_SPEED, '4.8');
    await expect(wrong).not.toHaveClass(/q-correct/);
    await expect(wrong.locator('.q-feedback')).toContainText('whole speed');
    await expect(await answer(page, WHOLE_SPEED, '2.4')).toHaveClass(/q-correct/);
  });

  test('"angle in equals angle out" is caught, and an answer to 3 significant figures is marked right', async ({ page }) => {
    const q = await answer(page, ANGLE_RULE, '48');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('angle out equal the angle in');
    await expect(await answer(page, ANGLE_RULE, '21.2')).toHaveClass(/q-correct/);
  });

  test('an angle from the normal put straight into the rule gets its own message', async ({ page }) => {
    const q = await answer(page, FROM_NORMAL, '12.3');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('from the normal');
    await expect(await answer(page, FROM_NORMAL, '58.8')).toHaveClass(/q-correct/);
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, ANGLE_RULE, '21.4')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which quantity does the coefficient of restitution multiply' });
    await q.getByRole('button', { name: /The speed of the ball/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('only one of them bounces');
    await q.getByRole('button', { name: /perpendicular to the surface/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the oblique impact page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="obliqueImpact"]')).toHaveCount(5);
    await expect(page.locator('svg.graph-svg[data-figure="obliqueImpact"][data-kind="surface"]')).toHaveCount(4);
    await expect(page.locator('svg.graph-svg[data-figure="obliqueImpact"][data-kind="corner"]')).toHaveCount(1);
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
    const outside = await page.evaluate(() => [...document.querySelectorAll('svg[data-figure="obliqueImpact"]')].flatMap((svg) => {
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
