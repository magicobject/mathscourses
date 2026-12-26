import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Diagrams for one variable" page in a real browser: typed answers are marked as the page promises, the
// author's own messages show for the common slips, the histograms, cumulative frequency graphs and box plots carry
// their data (the two from the practice data set included), the page is accessible in the states a student sees
// (light and dark, at 320px, after a wrong answer and a hint), and nothing is asked of another website. The answers
// themselves are recomputed in test-unit/stats-single-variable.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/single-variable.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'single-variable.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// The potato median (153.8), the Lerwick sunshine estimate from the data set (34), the missing egg bar (9) and the
// ages class (4.7).
const POTATO_MEDIAN = '.q[data-answers="153.8"]';
const SUNSHINE = '.q[data-answers="34"]';
const EGGS = '.q[data-answers="9"]';
const AGES = '.q[data-answers="4.7"]';

async function answer(page: Page, selector: string, value: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(value);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the Diagrams for one variable page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('an interpolated median is marked right, and the height read at gets its own message', async ({ page }) => {
    let q = await answer(page, POTATO_MEDIAN, '80');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('the height you read at');
    q = await answer(page, POTATO_MEDIAN, '153.8');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the estimate from the data set is marked right, and two slips get their own messages', async ({ page }) => {
    let q = await answer(page, SUNSHINE, '54');
    await expect(q.locator('.q-feedback')).toContainText('every month above 150 hours');
    q = await answer(page, SUNSHINE, '20');
    await expect(q.locator('.q-feedback')).toContainText('Add the whole bar from 200 to 270');
    q = await answer(page, SUNSHINE, '34');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a missing bar: the frequency given for the height gets its own message', async ({ page }) => {
    let q = await answer(page, EGGS, '45');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('divide by the width');
    q = await answer(page, EGGS, '9');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('an age class taken as 9 years wide gets its own message', async ({ page }) => {
    let q = await answer(page, AGES, '5.22');
    await expect(q.locator('.q-feedback')).toContainText('the width is 10');
    q = await answer(page, AGES, '4.7');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which class has the tallest bar' });
    await q.getByRole('button', { name: /^The class from 5 to 15/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('3.4');
    await q.getByRole('button', { name: /^The class from 0 to 5/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('3');
    await blanks.nth(1).fill('3');
    await blanks.nth(2).fill('17.5');
    await blanks.nth(3).fill('3.25');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('4');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written exam part shows its mark scheme on request, and every mark scheme uses M, A or B marks', async ({ page }) => {
    const q = page.locator('.q[data-type="show"]', { hasText: 'Give a reason why your estimates' });
    await q.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(q.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(10);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures carry their data', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  const barsOf = (page: Page, id: string) => page.locator(`svg[aria-labelledby^="${id}-t"] rect.stat-bar`).evaluateAll((nodes) => nodes.map((n) => ['lo', 'hi', 'f', 'fd'].map((name) => Number(n.getAttribute(`data-${name}`)))));

  test('the seedlings histogram starts and ends at the class boundaries of rounded data, with area equal to frequency', async ({ page }) => {
    const bars = await barsOf(page, 'single-variable-seedlings');
    expect(bars).toEqual([[19.5, 29.5, 12, 1.2], [29.5, 34.5, 15, 3], [34.5, 39.5, 21, 4.2], [39.5, 49.5, 24, 2.4], [49.5, 69.5, 8, 0.4]]);
    await expect(page.locator('svg[aria-labelledby^="single-variable-seedlings-t"] [data-break="x"]')).toHaveCount(1);
  });

  test('the missing-bar histogram has no bar from 5 to 10 minutes', async ({ page }) => {
    const bars = await barsOf(page, 'single-variable-calls-missing');
    expect(bars.map(([lo, hi]) => [lo, hi])).toEqual([[0, 2], [2, 5], [10, 20], [20, 40]]);
  });

  test('the two histograms from the data set have 360 months each', async ({ page }) => {
    for (const id of ['single-variable-lerwick-sunshine', 'single-variable-oxford-rain']) {
      const bars = await barsOf(page, id);
      expect(bars.reduce((total, [, , f]) => total + f, 0), id).toBe(360);
      for (const [lo, hi, f, fd] of bars) expect(Math.abs((hi - lo) * fd - f), id).toBeLessThan(1e-6);
    }
    expect((await barsOf(page, 'single-variable-oxford-rain')).map(([, , f]) => f)).toEqual([40, 82, 94, 60, 73, 11]);
  });

  test('the cumulative frequency graphs plot their points, and the box plots their five numbers', async ({ page }) => {
    const potatoes = await page.locator('svg[aria-labelledby^="single-variable-potatoes-t"] circle.pt').evaluateAll((nodes) => nodes.map((n) => [Number(n.getAttribute('data-x')), Number(n.getAttribute('data-cf'))]));
    expect(potatoes).toEqual([[80, 0], [120, 14], [140, 44], [160, 96], [200, 140], [260, 160]]);
    const box = page.locator('svg[aria-labelledby^="single-variable-january-oxford-t"] .box-plot');
    await expect(box).toHaveAttribute('data-median', '8.35');
    await expect(box).toHaveAttribute('data-q1', '6.6');
    await expect(box).toHaveAttribute('data-q3', '9.3');
    await expect(page.locator('svg[aria-labelledby^="single-variable-january-lerwick-t"] .box-plot')).toHaveAttribute('data-median', '6.1');
  });

  test('every figure on the page has a title and a description, and the links to the data-set page work', async ({ page }) => {
    const figures = page.locator('main svg.stats-fig');
    expect(await figures.count()).toBe(17);
    for (const svg of await figures.all()) {
      expect((await svg.locator('title').textContent())?.trim()).toBeTruthy();
      expect((await svg.locator('desc').textContent())?.trim()).toBeTruthy();
    }
    const response = await page.request.get('/courses/a-level-statistics/data-set.html');
    expect(response.ok()).toBe(true);
    expect(await page.locator('main a[href="data-set.html"]').count()).toBeGreaterThanOrEqual(3);
  });

  test('"Skip to the lesson" goes to the first lesson heading, and no id is used twice', async ({ page }) => {
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-histograms-with-unequal-class-widths$/);
    await expect(page.locator('#s-1-histograms-with-unequal-class-widths')).toBeVisible();
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open, and no sideways scroll', async ({ page }) => {
    test.setTimeout(120_000);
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
      const q = await answer(page, EGGS, '45');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, EGGS, '9');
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
