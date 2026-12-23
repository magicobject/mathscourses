import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Modelling with probability" page in a real browser: typed answers are marked as the page promises
// (a correctly rounded answer is right, a value rounded differently is not; a fraction must be in its simplest form),
// the author's own messages show for the common slips (treating linked events as independent, dividing by the wrong
// total, treating outcomes as equally likely), the judgement questions explain a wrong choice, the trees and the
// data-set bar charts are drawn with their data, the page is accessible in the states a student sees, light and dark
// and at 320px, and nothing is asked of another website.
// Every answer, wrong value and figure is recomputed in test-unit/stats-probability-modelling.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/probability-modelling.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'probability-modelling.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// Lerwick, P(wet | month before wet) to 3 significant figures; the weekend tree, P(both sunny); the library, P(Saturday)
const LERWICK_GIVEN_WET = '.q[data-answers="0.665"]';
const WEEKEND = '.q[data-answers="0.28"]';
const LIBRARY = '.q[data-answers="3/8"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the modelling with probability page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 3 significant figures is marked right, and other roundings are not', async ({ page }) => {
    await expect(await answer(page, LERWICK_GIVEN_WET, '0.665')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, LERWICK_GIVEN_WET, '0.66')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, LERWICK_GIVEN_WET, '0.6648')).not.toHaveClass(/q-correct/);
  });

  test('dividing by every month gets its own message', async ({ page }) => {
    const q = await answer(page, LERWICK_GIVEN_WET, '0.325');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divides by all 360 months');
  });

  test('treating linked days as independent gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, WEEKEND, '0.16');
    await expect(q.locator('.q-feedback')).toContainText('treats the days as independent');
    await answer(page, WEEKEND, '0.28');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a fraction must be in its simplest form, and treating the days as equally likely gets its own message', async ({ page }) => {
    const q = await answer(page, LIBRARY, '6/16');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('can be simplified');
    await answer(page, LIBRARY, '1/6');
    await expect(q.locator('.q-feedback')).toContainText('equally likely');
    await answer(page, LIBRARY, '3/8');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a judgement question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Kai says:' });
    await q.getByRole('button', { name: /0\.2 cubed, which is 0\.008/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('all three checks miss');
    await q.getByRole('button', { name: /1 minus 0\.8 cubed/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: 500 calls, P(under a minute) = 0.45 and P(longer than five minutes) = 0.19
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0.45');
    await blanks.nth(1).fill('0.36');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('0.19');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M, B, A or E marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(14);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MABE]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the two trees are drawn with six branches each, and their probabilities in the description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const id of ['probability-modelling-servers', 'probability-modelling-q-weekend']) {
      const figure = page.locator(`svg[data-figure="tree"][aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('g.branch[data-path][data-p]'), id).toHaveCount(6);
      expect(await figure.locator('desc').textContent(), id).toContain('A probability tree with two stages.');
    }
    await expect(page.locator(`${WEEKEND} .qtext + figure.qfig-lg svg`)).toHaveCount(1);
  });

  test('the two data-set charts are drawn with a bar for each calendar month', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const id of ['probability-modelling-oxford-frost', 'probability-modelling-q-lerwick']) {
      const figure = page.locator(`svg[data-figure="distributionBars"][aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect[data-x][data-p]'), id).toHaveCount(12);
      expect(await figure.locator('desc').textContent(), id).toContain('The counts are: January');
    }
    const q = page.locator('.q[data-type="mc"]', { hasText: 'how the 177 wet months fall' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('"given" is drawn as maths and read out as "given"', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('.q[data-answers="0.725"] .qtext math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives).toContain('P(B given A)');
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-building-a-probability-model$/);
    await expect(page.locator('#s-1-building-a-probability-model')).toBeVisible();
  });

  test('the GCSE topic it builds on and the data set page are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../gcse/probability-basics.html"]').first()).toBeVisible();
    for (const path of ['/courses/gcse/probability-basics.html', '/courses/a-level-statistics/data-set.html']) {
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
      const q = await answer(page, WEEKEND, '1.1');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, WEEKEND, '0.28');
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
