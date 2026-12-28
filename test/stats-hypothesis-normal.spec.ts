import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Statistics "Testing a normal mean" page in a real browser: typed answers are marked as the page promises (a
// p-value from the calculator or from a table is right, one rounded differently is not; a two-tailed critical region is
// accepted in either order; a negative critical value of z may be typed with a hyphen), the author's own messages show
// for the common slips (the standard deviation of one value instead of the mean's, the upper tail for a lower-tail
// test, 5% in each tail, rounding a sample size down), the four normal curves are drawn with their mean, standard
// deviation and hatched regions, the sample mean is drawn with a bar and read out as "X bar", and the page is accessible
// in the states a student sees, light and dark and at 320px, with nothing asked of another website.
// Every answer, wrong value, critical value and figure is recomputed from the mean, the standard deviation and the
// sample size in test-unit/stats-hypothesis-normal.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/hypothesis-normal.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'hypothesis-normal.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// The kettle: N(4.2, 0.35^2), n = 14, P(sample mean <= 4.065); the two-tailed region for mu = 140, sigma = 12, n = 16
// at 5%; the smallest sample size for sigma = 4, mu = 20, a mean of 18.9 at 5%; the lower 4% critical value of Z.
const P_VALUE = '.q[data-answers="0.0745;0.0749"]';
const TWO_TAILED = '.q[data-answers="134.12 and 145.88"]';
const SAMPLE_SIZE = '.q[data-answers="36"]';
const CRITICAL_Z = '.q[data-answers="-1.75"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the normal mean testing page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the p-value from the calculator and from a table are both right, and one rounded differently is not', async ({ page }) => {
    await expect(await answer(page, P_VALUE, '0.074')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, P_VALUE, '0.07448')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, P_VALUE, '0.0749')).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await expect(await answer(page, P_VALUE, '0.0745')).toHaveClass(/q-correct/);
  });

  test('the standard deviation of one value, and the wrong tail, each get their own message', async ({ page }) => {
    let q = await answer(page, P_VALUE, '0.3499');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('That uses standard deviation 0.35, for one boil');
    q = await answer(page, P_VALUE, '0.9255');
    await expect(q.locator('.q-feedback')).toContainText('That is the upper tail');
  });

  test('a two-tailed region is accepted in either order, and 5% in each tail gets its own message', async ({ page }) => {
    const q = await answer(page, TWO_TAILED, '135.07 and 144.93');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('You put 5% in each tail');
    await answer(page, TWO_TAILED, '145.88 and 134.12');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a sample size rounded down gets its own message, then the whole number above is marked right', async ({ page }) => {
    const q = await answer(page, SAMPLE_SIZE, '35');
    await expect(q.locator('.q-feedback')).toContainText('Round up');
    await answer(page, SAMPLE_SIZE, '36');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a negative critical value of z typed with a hyphen is right, and the positive one is not', async ({ page }) => {
    const q = await answer(page, CRITICAL_Z, '1.75');
    await expect(q).not.toHaveClass(/q-correct/);
    await answer(page, CRITICAL_Z, '-1.75');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Amir says:' });
    await q.getByRole('button', { name: /He should compare with 0.025/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('the whole 5% goes in one tail');
    await q.getByRole('button', { name: /has standard deviation 6 divided by 5/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, accepts the table answer, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: screws N(25, 1.2^2), n = 16, the mean less than 24.57
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('1.2');
    await blanks.nth(1).fill('0.0759');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('0.3');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
    // a table user rounds z to -1.43 and gets 0.0764: also right (on a fresh load, as a right blank locks)
    await page.reload();
    await blanks.nth(0).fill('0.3');
    await blanks.nth(1).fill('0.0764');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(7);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the normal curves are drawn with their mean and standard deviation, and the regions the text describes hatched', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curves = [
      ['hypothesis-normal-one-carton', '500', '6', [['476', '496']]],
      ['hypothesis-normal-nine-cartons', '500', '2', [['492', '496']]],
      ['hypothesis-normal-cartons-region', '500', '2', [['492', '496.71']]],
      ['hypothesis-normal-cartons-two-tails', '500', '2', [['492', '496.08'], ['503.92', '508']]],
      ['hypothesis-normal-which-level', '45', '1', [['47.33', '49']]],
    ] as const;
    for (const [id, mu, sigma, regions] of curves) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure, id).toHaveAttribute('data-figure', 'normalCurve');
      await expect(figure, id).toHaveAttribute('data-mu', mu);
      await expect(figure, id).toHaveAttribute('data-sigma', sigma);
      const shaded = figure.locator('.shaded-region');
      await expect(shaded, id).toHaveCount(regions.length);
      for (const [i, [from, to]] of regions.entries()) {
        await expect(shaded.nth(i), id).toHaveAttribute('data-from', from);
        await expect(shaded.nth(i), id).toHaveAttribute('data-to', to);
      }
    }
    // the question figure sits inside its question, after the question text, and its description never names the level
    const q = page.locator('.q[data-type="mc"]', { hasText: 'At which significance level was the test carried out?' });
    await expect(q.locator('.qtext + figure svg')).toHaveCount(1);
    expect(await q.locator('figure desc').textContent()).not.toMatch(/%|level/);
  });

  test('the sample mean is drawn with a bar and read out as X bar, and H0 as H sub 0', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives).toContain('X bar is distributed as N(mu, sigma squared, all over n)');
    expect(alternatives).toContain('H sub 0');
    const bar = page.locator('main math mover[accent="true"]').first();
    await expect(bar.locator('mo')).toHaveText('\u00af');
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-distribution-of-a-sample-mean$/);
    await expect(page.locator('#s-1-the-distribution-of-a-sample-mean')).toBeVisible();
  });

  test('the two topics it builds on are named, and any that is linked opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const needs = page.locator('ul.needs');
    for (const name of ['Hypothesis tests with the binomial', 'The normal distribution']) await expect(needs).toContainText(name);
    for (const href of await needs.locator('a[href]:not([href^="#"]):not([href*=":"])').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href') ?? ''))) {
      const response = await page.request.get(`/courses/a-level-statistics/${href}`);
      expect(response.ok(), href).toBe(true);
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
      const q = await answer(page, P_VALUE, '0.9255');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, P_VALUE, '0.0745');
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
