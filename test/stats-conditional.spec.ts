import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Conditional probability" page in a real browser: typed answers are marked as the page promises
// (a correctly rounded answer is right, a value rounded differently is not; a fraction must be in its simplest form),
// the author's own messages show for the common slips (dividing by the wrong event, dividing by the whole sample,
// one path only, putting the first pick back), the Venn diagrams and trees are drawn with their data, "given" is
// drawn as maths and read out, the page is accessible in the states a student sees, light and dark and at 320px,
// and nothing is asked of another website.
// Every answer, wrong value and figure is recomputed in test-unit/stats-conditional.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/conditional.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'conditional.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// the online shop, P(K | N) to 3 significant figures; the parcels tree, P(error); two black pens without replacement
const SHOP_GIVEN_NEXT_DAY = '.q[data-answers="0.815"]';
const PARCELS = '.q[data-answers="0.061"]';
const PENS = '.q[data-answers="5/33"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the conditional probability page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 3 significant figures is marked right, and other roundings are not', async ({ page }) => {
    await expect(await answer(page, SHOP_GIVEN_NEXT_DAY, '0.815')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, SHOP_GIVEN_NEXT_DAY, '0.81')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, SHOP_GIVEN_NEXT_DAY, '0.8145')).not.toHaveClass(/q-correct/);
  });

  test('dividing by the wrong event gets its own message', async ({ page }) => {
    const q = await answer(page, SHOP_GIVEN_NEXT_DAY, '0.64');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divide by the 275 next-day orders');
  });

  test('dividing by the whole sample gets its own message', async ({ page }) => {
    const q = await answer(page, SHOP_GIVEN_NEXT_DAY, '0.448');
    await expect(q.locator('.q-feedback')).toContainText('divides by all 500 orders');
  });

  test('one path only gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, PARCELS, '0.026');
    await expect(q.locator('.q-feedback')).toContainText('one path only');
    await answer(page, PARCELS, '0.061');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a fraction must be in its simplest form, and putting the first pen back gets its own message', async ({ page }) => {
    const q = await answer(page, PENS, '20/132');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('can be simplified');
    await answer(page, PENS, '25/144');
    await expect(q.locator('.q-feedback')).toContainText('puts the first pen back');
    await answer(page, PENS, '5/33');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Fay says:' });
    await q.getByRole('button', { name: /share from S/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('Knowing it is faulty changes it');
    await q.getByRole('button', { name: /0\.024 divided by 0\.045/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: 160 cars, 40 diesel, P(T | D) = 0.925, 3 diesel fails, P(D | T') = 0.125
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0.925');
    await blanks.nth(1).fill('3');
    await blanks.nth(2).fill('0.12');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(blanks.nth(2)).toHaveClass(/blank-wrong/);
    await blanks.nth(2).fill('0.125');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(2)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(10);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the two Venn diagrams are drawn with a value in each of the four regions', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const id of ['conditional-venn-worked', 'conditional-q-venn']) {
      const figure = page.locator(`svg[data-figure="venn"][aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-region][data-value]'), id).toHaveCount(4);
    }
    const q = page.locator('.q', { hasText: 'shows the probabilities for events' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('the five trees are drawn with six branches each, and their probabilities in the description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const id of ['conditional-jar', 'conditional-commute', 'conditional-q-parcels', 'conditional-scanner', 'conditional-q-routes']) {
      const figure = page.locator(`svg[data-figure="tree"][aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('g.branch[data-path][data-p]'), id).toHaveCount(6);
      expect(await figure.locator('desc').textContent(), id).toContain('A probability tree with two stages.');
    }
    await expect(page.locator(`${PARCELS} .qtext + figure.qfig-lg svg`)).toHaveCount(1);
  });

  test('P(K given N) is drawn as maths and read out as "given"', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternative = await page.locator(`${SHOP_GIVEN_NEXT_DAY} .qtext math`).first().getAttribute('alttext');
    expect(alternative ?? '').toContain('P(K given N)');
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-conditional-probability-from-a-two-way$/);
    await expect(page.locator('#s-1-conditional-probability-from-a-two-way')).toBeVisible();
  });

  test('the topics it builds on and the data set page are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../gcse/conditional-probability.html"]').first()).toBeVisible();
    await expect(page.locator('a[href="probability-laws.html"]').first()).toBeVisible();
    for (const path of ['/courses/gcse/conditional-probability.html', '/courses/a-level-statistics/data-set.html', '/courses/a-level-statistics/probability-laws.html']) {
      const response = await page.request.get(path);
      expect(response.ok(), path).toBe(true);
    }
  });

  test('no id is used twice on the page', async () => {
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every check line open, and no sideways scroll', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 320, height: 640 });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(PAGE_PATH);
      await page.locator('details.recap').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
      await page.locator('details.check-line').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
      expect(await violations(page), `${scheme}: opened`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${scheme}: no sideways scroll`).toBeLessThanOrEqual(320);
    }
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = await answer(page, PARCELS, '0.14');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, PARCELS, '0.061');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('the console has no errors and nothing is asked of another website', async ({ page }) => {
    const errors: string[] = [];
    const outside: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    await page.goto(PAGE_PATH);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
    expect(outside).toEqual([]);
  });
});
