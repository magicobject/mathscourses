import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Location and spread" page in a real browser: typed answers are marked as the page promises (a
// correctly rounded answer is right, a value rounded differently is not), the author's own messages show for the common
// slips (the total left undivided, the range for the interquartile range, sigma for s, averaged standard deviations,
// the coding number added to a spread), the histograms and the box plot are drawn with their data, the bar and sigma
// notation is read out in words, the page is accessible in the states a student sees, light and dark and at 320px, and
// nothing is asked of another website.
// Every answer, wrong value and figure is recomputed in test-unit/stats-measures.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/measures.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'measures.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// the mean of seven eggs (2 d.p.); the interquartile range of 12 train delays; s for four values (3 s.f.);
// a combined standard deviation (3 s.f.); undoing coding for a standard deviation
const EGGS = '.q[data-answers="59.89"]';
const TRAINS = '.q[data-answers="6.5"]';
const SAMPLE_SD = '.q[data-answers="0.698"]';
const COMBINED = '.q[data-answers="3.03"]';
const CODED_SD = '.q[data-answers="9.2"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the location and spread page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 2 decimal places is marked right, and other roundings are not', async ({ page }) => {
    await expect(await answer(page, EGGS, '59.89')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, EGGS, '59.9')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, EGGS, '59.886')).not.toHaveClass(/q-correct/);
  });

  test('the total left undivided gets its own message', async ({ page }) => {
    const q = await answer(page, EGGS, '419.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Divide it by the 7 eggs');
  });

  test('the range in place of the interquartile range gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, TRAINS, '23');
    await expect(q.locator('.q-feedback')).toContainText('That is the range');
    await answer(page, TRAINS, '6.5');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('sigma where the question asks for s gets its own message', async ({ page }) => {
    const q = await answer(page, SAMPLE_SD, '0.604');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('The question asks for');
  });

  test('averaging two standard deviations gets its own message', async ({ page }) => {
    const q = await answer(page, COMBINED, '2.5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Combine the totals');
  });

  test('adding the coding number to a standard deviation gets its own message', async ({ page }) => {
    const q = await answer(page, CODED_SD, '129.2');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Do not add the 120');
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Gus says:' });
    await q.getByRole('button', { name: /found the wrong mean/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('The mean is right');
    await q.getByRole('button', { name: /square of the total instead/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the fifth faded example: the standard deviation of 3, 7, 8 and 10 (blanks 26, 6.5 and 2.55)
    const faded = page.locator('.worked.faded').nth(4);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0');
    await blanks.nth(1).fill('6.5');
    await blanks.nth(2).fill('2.55');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('26');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(10);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the two histograms are drawn with a bar for each class, and the box plot with its five values', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, bars] of [['measures-calls', 4], ['measures-parcels', 5]] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect.stat-bar[data-lo][data-hi][data-f][data-fd]'), id).toHaveCount(bars);
      expect(await figure.locator('desc').textContent(), id).toContain('The classes and frequencies are');
    }
    const box = page.locator('svg[aria-labelledby="measures-bus-box-t measures-bus-box-d"]');
    await expect(box.locator('g.box-plot[data-min="12"][data-q1="27"][data-median="33"][data-q3="41.5"][data-max="58"]')).toHaveCount(1);
    // the box plot sits inside its question, after the question text
    const q = page.locator('.q', { hasText: 'The box plot shows the journey times' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('x bar and the capital sigma are drawn as maths and read out in words', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator(`${EGGS} .qtext math, ${EGGS} .solution math`).evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives).toContain('sum of x');
    const xBar = await page.locator('.q[data-answers="11.2"] .qtext math[alttext="x bar"]').count();
    expect(xBar).toBe(1);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-mean-median-mode-and-midrange$/);
    await expect(page.locator('#s-1-the-mean-median-mode-and-midrange')).toBeVisible();
  });

  test('the GCSE topics it builds on and the practice data set are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [href, path] of [
      ['../gcse/averages.html', '/courses/gcse/averages.html'],
      ['../gcse/histograms-cumulative-frequency.html', '/courses/gcse/histograms-cumulative-frequency.html'],
      ['data-set.html', '/courses/a-level-statistics/data-set.html'],
    ] as const) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first(), href).toBeVisible();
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
      const q = await answer(page, TRAINS, '23');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, TRAINS, '6.5');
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
