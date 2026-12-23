import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { reloadFresh } from './support/reload-fresh';

// The Further Mechanics "Successive collisions" page in a real browser: typed answers are marked as the page promises
// (a right answer is right, a value from a named slip gets its own message, a letter answer is right in each written
// form), the staged collision figures, the motion lines and the bounce graph are drawn, the page fits 320px with no
// sideways scroll, and it is accessible light and dark. Every answer, wrong value and solution number is recomputed in
// test-unit/fmech-successive-collisions.test.mjs.
const PAGE_PATH = '/courses/further-mechanics/successive-collisions.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const CHAIN_C = '.q:has-text("masses 2 kilograms, 4 kilograms and 1 kilogram")';
const WALL_SIGN = '.q:has-text("Particle B moves right at 5 metres per second and hits a fixed wall")';
const MEET_TIME = '.q:has-text("towards a fixed wall 2.4 metres away")';
const LETTERS_A_OF_MASS_3M = '.q:has-text("Particle A, of mass 3m")';
const TOTAL_TIME = '.q:has-text("height of 1.6 metres")';

async function answer(page: Page, selector: string, typedAnswer: string) {
  const q = page.locator(selector).first();
  await q.getByLabel('Your answer').fill(typedAnswer);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the successive collisions page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right answer is marked right, and using the wrong particle\'s velocity gets its own message', async ({ page }) => {
    const q = await answer(page, CHAIN_C, '10.8');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('A&rsquo;s velocity'.replace('&rsquo;', '’'));
    await expect(await answer(page, CHAIN_C, '5.4')).toHaveClass(/q-correct/);
  });

  test('a wall answer with the wrong sign gets its own message', async ({ page }) => {
    const q = await answer(page, WALL_SIGN, '2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong sign');
    await expect(await answer(page, WALL_SIGN, '-2')).toHaveClass(/q-correct/);
  });

  test('closing the gap at the difference of the speeds gets its own message', async ({ page }) => {
    const q = await answer(page, MEET_TIME, '3.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('sum');
    await expect(await answer(page, MEET_TIME, '0.64')).toHaveClass(/q-correct/);
  });

  for (const form of ['u(3-e)/4', '(3-e)u/4', '(3u-eu)/4', '0.75u-0.25eu']) {
    test(`a letter answer is right written as ${form}`, async ({ page }) => {
      await expect(await answer(page, LETTERS_A_OF_MASS_3M, form)).toHaveClass(/q-correct/);
    });
  }

  test('a letter answer with the wrong sign on e is not right, and gets its message', async ({ page }) => {
    const q = await answer(page, LETTERS_A_OF_MASS_3M, 'u(3+e)/4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('wrong sign');
  });

  test('an answer to 3 significant figures is right written as 4.00 or 4', async ({ page }) => {
    await expect(await answer(page, TOTAL_TIME, '4.00')).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await expect(await answer(page, TOTAL_TIME, '4')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'A moves left at 2 metres per second and B moves left at 4' });
    await q.getByRole('button', { name: /^No: A is slower than B/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('compares speeds');
    await q.getByRole('button', { name: /^Yes: B/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });
});

test.describe('the successive collisions page is well formed', () => {
  test('the figures are drawn: staged collisions, motion lines and the bounce graph', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg.graph-svg[data-figure="collisionLine"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="collisionLine"][data-rows^="stage-1,stage-2,stage-3"]')).toHaveCount(3);
    await expect(page.locator('svg.graph-svg[data-figure="motionLine"]')).toHaveCount(2);
    await expect(page.locator('svg.graph-svg[data-figure="motionGraph"]')).toHaveCount(1);
    await expect(page.locator('table.data-table')).toHaveCount(6);
  });

  test('the staged figures keep every label inside the picture and apart from the others in its row', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const overlaps = await page.evaluate(() => {
      const problems: string[] = [];
      for (const svg of document.querySelectorAll('svg[data-figure="collisionLine"]')) {
        const box = svg.getBoundingClientRect();
        const labels = [...svg.querySelectorAll('text')].map((t) => ({ text: t.textContent ?? '', r: t.getBoundingClientRect() }));
        for (const { text, r } of labels) if (r.left < box.left - 1 || r.right > box.right + 1) problems.push(`${svg.id}: "${text}" leaves the picture`);
        labels.forEach((a, i) => labels.slice(i + 1).forEach((b) => {
          const apart = a.r.right <= b.r.left || b.r.right <= a.r.left || a.r.bottom <= b.r.top || b.r.bottom <= a.r.top;
          if (!apart) problems.push(`${svg.id}: "${a.text}" overlaps "${b.text}"`);
        }));
      }
      return problems;
    });
    expect(overlaps).toEqual([]);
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
