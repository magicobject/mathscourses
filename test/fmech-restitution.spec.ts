import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { reloadFresh } from './support/reload-fresh';

// The Further Mechanics "Newton's law of restitution" page in a real browser: typed answers are marked as the page
// promises (a right answer is right, a value from a named slip gets its own message, a letter answer is right in each
// written form), the figures with their approach and separation brackets are drawn, the page fits 320px with no
// sideways scroll, and it is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fmech-restitution.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/restitution.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const SAME_WAY = '.q:has-text("A, at 11 metres per second, catches B")';
const TWO_UNKNOWNS = '.q:has-text("Particle A, of mass 2 kilograms, moves right at 10 metres per second and hits particle B, of mass 3")';
const LETTERS_B_OF_MASS_3M = '.q:has-text("Find the speed of B after the collision, in terms of")';
const EXAM_A_LETTERS = '.q:has-text("[3 marks] Find the velocity of A after the collision, in terms of")';
const DROP_HEIGHT = '.q:has-text("height of 1.6 metres")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the restitution page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, and the wrong order of subtraction gets its own message', async ({ page }) => {
    const q = await answer(page, SAME_WAY, '4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong order');
    await expect(await answer(page, SAME_WAY, '10')).toHaveClass(/q-correct/);
  });

  test('applying e to one particle gets its own message', async ({ page }) => {
    const q = await answer(page, TWO_UNKNOWNS, '6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('one particle');
    await expect(await answer(page, TWO_UNKNOWNS, '6.4')).toHaveClass(/q-correct/);
  });

  for (const form of ['u(1+e)/4', '(1+e)u/4', '(u+eu)/4', '0.25u(1+e)']) {
    test(`a letter answer is right written as ${form}`, async ({ page }) => {
      await expect(await answer(page, LETTERS_B_OF_MASS_3M, form)).toHaveClass(/q-correct/);
    });
  }

  test('a letter answer with the wrong sign is not right, and e applied to one particle gets its message', async ({ page }) => {
    await expect(await answer(page, LETTERS_B_OF_MASS_3M, 'u(1-e)/4')).not.toHaveClass(/q-correct/);
    await reloadFresh(page);
    const q = await answer(page, LETTERS_B_OF_MASS_3M, 'eu');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('alone');
  });

  test('an exam letter answer is right in two written forms', async ({ page }) => {
    await expect(await answer(page, EXAM_A_LETTERS, 'u(1-e)/2')).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await expect(await answer(page, EXAM_A_LETTERS, '(u-eu)/2')).toHaveClass(/q-correct/);
  });

  test('an answer to 3 significant figures is right written as 0.900 or 0.9', async ({ page }) => {
    await expect(await answer(page, DROP_HEIGHT, '0.900')).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await expect(await answer(page, DROP_HEIGHT, '0.9')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which rebound speed is impossible' });
    await q.getByRole('button', { name: /^0 metres per second/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('clay');
    await q.getByRole('button', { name: /7 metres per second/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the restitution page is well formed', () => {
  test('the figures are drawn, with the approach and separation brackets', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="collisionLine"]')).toHaveCount(10);
    await expect(page.locator('svg.graph-svg g.relative-speed[data-relative="approach"]')).toHaveCount(6);
    await expect(page.locator('svg.graph-svg g.relative-speed[data-relative="separation"]')).toHaveCount(6);
    await expect(page.locator('table.data-table')).toHaveCount(4);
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
