import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Discrete probability distributions" page in a real browser: typed answers are marked as the page
// promises (3 significant figures, a fraction, a fraction in its simplest form), the author's own messages show for the
// common slips (giving k instead of the probability, including an end value that "more than" leaves out, a fraction
// that is not simplified, a rounded decimal where a fraction is asked for), the five bar charts are drawn with their
// data, the tables scroll inside their own box, the page is accessible in the states a student sees, light and dark and
// at 320px, and nothing is asked of another website.
// Every answer, wrong value and figure is recomputed in test-unit/stats-discrete-distributions.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/discrete-distributions.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'discrete-distributions.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// P(X = x) = k(x + 3), P(X = 2) to 3 s.f.; a table, P(X > 4); two dice, P(difference = 2) in its simplest form;
// two dice, P(E = 1) as a fraction
const THREE_FIGURES = '.q[data-answers="0.278"]';
const MORE_THAN = '.q[data-answers="0.33"]';
const SIMPLEST = '.q[data-answers="2/9"]';
const FRACTION = '.q[data-answers="4/9"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the discrete distributions page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 3 significant figures is marked right, and other roundings are not', async ({ page }) => {
    await expect(await answer(page, THREE_FIGURES, '0.28')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, THREE_FIGURES, '0.2778')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, THREE_FIGURES, '0.278')).toHaveClass(/q-correct/);
  });

  test('giving k instead of the probability gets its own message', async ({ page }) => {
    const q = await answer(page, THREE_FIGURES, '0.0556');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('That is');
  });

  test('"more than" that keeps its end value gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, MORE_THAN, '0.57');
    await expect(q.locator('.q-feedback')).toContainText('which includes 4');
    await answer(page, MORE_THAN, '0.33');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a fraction that is not simplified is not marked right where the simplest form is asked for', async ({ page }) => {
    const q = await answer(page, SIMPLEST, '8/36');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('can be simplified');
    await answer(page, SIMPLEST, '2/9');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a rounded decimal is not accepted where a fraction is asked for', async ({ page }) => {
    const q = await answer(page, FRACTION, '0.444');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('exact fraction');
    await answer(page, FRACTION, '4/9');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Bilal says:' });
    await q.getByRole('button', { name: /total should be set equal to 3/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('The slip is in the total');
    await q.getByRole('button', { name: /add up to 24k/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the second faded example: 0.1 + k + 3k + 0.22 = 1
    const faded = page.locator('.worked.faded').nth(1);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('1');
    await blanks.nth(1).fill('0.17');
    await blanks.nth(2).fill('0.51');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('0.68');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(8);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and tables are drawn', () => {
  test('the five bar charts are drawn, one bar for each value, with the data on each bar', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const charts = [
      ['discrete-distributions-three-coins', 4],
      ['discrete-distributions-cumulative', 5],
      ['discrete-distributions-uniform-spinner', 8],
      ['discrete-distributions-larger-score', 6],
      ['discrete-distributions-which-formula', 4],
    ] as const;
    for (const [id, bars] of charts) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect.stat-bar[data-x][data-p]'), id).toHaveCount(bars);
      expect(await figure.locator('desc').textContent(), id).toMatch(/P\([XD] = 1\) is/);
    }
    // the question chart sits inside its question, after the question text
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which formula gives it' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('the phrase charts and number lines show which values are counted', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, hatched] of [['at-most', 3], ['between', 3], ['at-least', 2]] as const) {
      await expect(page.locator(`svg[aria-labelledby^="discrete-distributions-${id}-t"] rect.bar-hatch[data-highlight="true"]`), id).toHaveCount(hatched);
    }
    await expect(page.locator('svg[aria-labelledby^="discrete-distributions-number-lines"] circle.pt')).toHaveCount(5 + 4 + 7 + 6);
  });

  test('every table is in its own named, focusable box, so a wide one scrolls inside it', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const regions = page.locator('main .data-region');
    expect(await regions.count()).toBeGreaterThanOrEqual(9);
    const unboxed = await page.locator('main table').evaluateAll((tables) => tables.filter((table) => !table.closest('.data-region')).length);
    expect(unboxed).toBe(0);
    for (const region of await regions.all()) {
      await expect(region).toHaveAttribute('role', 'region');
      await expect(region).toHaveAttribute('tabindex', '0');
      expect(await region.getAttribute('aria-label')).toBeTruthy();
    }
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-random-variables-and-their-distributio$/);
    await expect(page.locator('#s-1-random-variables-and-their-distributio')).toBeVisible();
  });

  test('the GCSE topic it builds on and the data set page are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const href of ['../gcse/probability-basics.html', 'data-set.html']) {
      await expect(page.locator(`main a[href="${servedHref(`${href}`, () => true)}"]`).first()).toBeVisible();
    }
    for (const path of ['/courses/gcse/probability-basics.html', '/courses/a-level-statistics/data-set.html']) {
      expect((await page.request.get(path)).ok(), path).toBe(true);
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
      const q = await answer(page, MORE_THAN, '0.67');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, MORE_THAN, '0.33');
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
