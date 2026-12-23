import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Exclusive and independent events" page in a real browser: typed answers are marked as the page
// promises (an exact decimal is right and a near one is not; a fraction must be in its simplest form), the author's own
// messages show for the common slips (adding without taking away the overlap, adding instead of multiplying, a fraction
// not simplified), the Venn diagrams and tree diagrams are drawn with their data, the page is accessible in the states a
// student sees, light and dark and at 320px, and nothing is asked of another website.
// Every answer, wrong value, blank and figure is worked out again in test-unit/stats-probability-laws.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/probability-laws.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'probability-laws.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// P(A) = 0.5, P(B) = 0.36, P(A and B) = 0.18: P(A or B); the bottle tree: no fault; the museum visitors, simplest form
const ADDITION = '.q[data-answers="0.68"]';
const TREE = '.q[data-answers="0.874"]';
const MUSEUM = '.q[data-answers="13/18"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the exact decimal is marked right, and a near value is not', async ({ page }) => {
    await expect(await answer(page, TREE, '0.87')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, TREE, '0.874')).toHaveClass(/q-correct/);
  });

  test('adding without taking away the overlap gets its own message', async ({ page }) => {
    const q = await answer(page, ADDITION, '0.86');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('counts the overlap twice');
    await answer(page, ADDITION, '0.68');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('adding along a tree path gets its own message', async ({ page }) => {
    const q = await answer(page, TREE, '1.87');
    await expect(q.locator('.q-feedback')).toContainText('Along a path, multiply');
  });

  test('a fraction that is not simplified gets its own message, and the simplest form is marked right', async ({ page }) => {
    const q = await answer(page, MUSEUM, '52/72');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('can be simplified');
    await answer(page, MUSEUM, '13/18');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Kit says:' });
    await q.getByRole('button', { name: /always P\(J\) times P\(K\)/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('true only for independent events');
    await q.getByRole('button', { name: /only right for independent events/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the fourth faded example: J and K independent, P(J) = 0.7 and P(K) = 0.2
    const faded = page.locator('.worked.faded').nth(3);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0.9');
    await blanks.nth(1).fill('0.8');
    await blanks.nth(2).fill('0.56');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('0.14');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(11);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures, tables and notation are drawn', () => {
  test('the Venn diagrams show a number in each region, and the trees a probability on each branch', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const venns = ['probability-laws-cards', 'probability-laws-venn-worked', 'probability-laws-q-venn', 'probability-laws-addition', 'probability-laws-exclusive', 'probability-laws-q-venn-counts', 'probability-laws-flip-venn', 'probability-laws-q-flip-venn'];
    for (const id of venns) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('[data-region]'), id).toHaveCount(4);
    }
    for (const id of ['probability-laws-archers', 'probability-laws-q-tree']) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('g.branch[data-p]'), id).toHaveCount(6);
    }
    // a question figure sits inside its question, after the question text
    await expect(page.locator(`${TREE} .qtext + figure.qfig-lg svg`)).toHaveCount(1);
    await expect(page.locator('svg[aria-labelledby="probability-laws-q-venn-counts-t probability-laws-q-venn-counts-d"] [data-region="both"]')).toHaveAttribute('data-value', '8');
  });

  test('the two-way tables from the data set are on the page, and the data set page opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.getByRole('region', { name: 'Frost and sunshine at Oxford, 360 months' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Rain and sunshine at Lerwick, 360 months' })).toBeVisible();
    const response = await page.request.get('/courses/a-level-statistics/data-set.html');
    expect(response.ok()).toBe(true);
  });

  test('set notation is drawn as maths and read out', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator(`${ADDITION} .qtext math[alttext*="intersect"]`)).toHaveCount(1);
    await expect(page.locator(`${ADDITION} .qtext math[alttext*="union"]`)).toHaveCount(1);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-events-and-set-notation$/);
    await expect(page.locator('#s-1-events-and-set-notation')).toBeVisible();
  });

  test('the GCSE topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../gcse/probability-basics.html"]').first()).toBeVisible();
    const response = await page.request.get('/courses/gcse/probability-basics.html');
    expect(response.ok()).toBe(true);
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
      const q = await answer(page, ADDITION, '1.04');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, ADDITION, '0.68');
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
