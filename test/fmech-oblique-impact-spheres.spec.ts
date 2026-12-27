import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Mechanics "Oblique impact of two smooth spheres" page in a real browser: typed answers are marked as the
// page promises (a right answer is right, a value from a named slip gets its own message), the figures are drawn, the
// page fits 320px with no sideways scroll, and the page is accessible light and dark. Every answer, wrong value and
// solution number is recomputed in test-unit/fmech-oblique-impact-spheres.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/oblique-impact-spheres.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

// the whole speed in the along row (lesson 4); the new angle taken as the deflection (lesson 7); B's part along the line
// given the wrong sign (lesson 3)
const WHOLE_SPEED = '.q:has-text("hits it at 12 metres per second")';
const DEFLECTION = '.q:has-text("makes 20 degrees with the line of centres. After the impact, A has 2")';
const SIGN = '.q:has-text("each of mass 2 kilograms collide. Immediately")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the oblique impact of spheres page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the whole speed in the along row gets its own message, and the right answer is marked right', async ({ page }) => {
    const wrong = await answer(page, WHOLE_SPEED, '10.2');
    await expect(wrong).not.toHaveClass(/q-correct/);
    await expect(wrong.locator('.q-feedback')).toContainText('whole speed');
    await expect(await answer(page, WHOLE_SPEED, '8.25')).toHaveClass(/q-correct/);
  });

  test('the new angle taken as the deflection is caught', async ({ page }) => {
    const q = await answer(page, DEFLECTION, '68.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Take away the 20 degrees');
    await expect(await answer(page, DEFLECTION, '48.2')).toHaveClass(/q-correct/);
  });

  test('a part along the line with the wrong sign gets its own message', async ({ page }) => {
    const q = await answer(page, SIGN, '4.75');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('positive direction from A to B');
    await expect(await answer(page, SIGN, '4')).toHaveClass(/q-correct/);
  });

  test('a close answer that is not the key is not marked right', async ({ page }) => {
    await expect(await answer(page, DEFLECTION, '48.4')).not.toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'In which direction does the second sphere move' });
    await q.getByRole('button', { name: /In the direction the first sphere was moving/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('only along the line of centres');
    await q.getByRole('button', { name: /Along the line through the two centres/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the oblique impact of spheres page is well formed', () => {
  test('the figures are drawn', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="obliqueImpact"]')).toHaveCount(4);
    await expect(page.locator('svg.graph-svg[data-figure="obliqueImpact"][data-kind="spheres"]')).toHaveCount(4);
    for (const [kind, count] of [['contactTriangle', 1], ['sphereParts', 2], ['collisionLine', 1], ['deflection', 1]] as const) {
      await expect(page.locator(`svg.graph-svg[data-figure="${kind}"]`)).toHaveCount(count);
    }
    await expect(page.locator('table.data-table')).toHaveCount(9);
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
    const outside = await page.evaluate(() => [...document.querySelectorAll('figure svg[data-figure]')].flatMap((svg) => {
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
