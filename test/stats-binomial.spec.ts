import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "The binomial distribution" page in a real browser: typed answers are marked as the page promises
// (a correctly rounded answer is right, a value rounded differently is not), the author's own messages show for the
// common slips (the complement that ends one too high, the difference that leaves out its lower end, the missing nCr),
// the four bar charts are drawn with their data, the page is accessible in the states a student sees, light and dark
// and at 320px, and nothing is asked of another website.
// Every answer, wrong value and figure is recomputed from n and p in test-unit/stats-binomial.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/binomial.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'binomial.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// B(6, 0.3), P(X = 2) by the formula; B(20, 0.3), P(X >= 6); B(19, 0.6), P(8 < X <= 13)
const FORMULA = '.q[data-answers="0.3241"]';
const AT_LEAST = '.q[data-answers="0.5836"]';
const BETWEEN = '.q[data-answers="0.7486"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the binomial page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 4 decimal places is marked right', async ({ page }) => {
    await expect(await answer(page, FORMULA, '0.3241')).toHaveClass(/q-correct/);
  });

  test('a value rounded to a different accuracy is not marked right', async ({ page }) => {
    await expect(await answer(page, FORMULA, '0.324')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, FORMULA, '0.32414')).not.toHaveClass(/q-correct/);
  });

  test('one order without nCr gets its own message', async ({ page }) => {
    const q = await answer(page, FORMULA, '0.0216');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('number of orders');
  });

  test('a complement that ends one too high gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, AT_LEAST, '0.392');
    await expect(q.locator('.q-feedback')).toContainText('The complement of');
    await answer(page, AT_LEAST, '0.5836');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a difference that keeps the excluded lower end gets its own message', async ({ page }) => {
    const q = await answer(page, BETWEEN, '0.8018');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('leaves out 8');
  });

  test('a fraction in its simplest form is accepted, and one not in its simplest form is not', async ({ page }) => {
    const q = page.locator('.q[data-answers="1/3"]');
    await q.getByLabel('Your answer').fill('2/6');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('simplest form');
    await q.getByLabel('Your answer').fill('0.3333');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('exact fraction');
    await q.getByLabel('Your answer').fill('1/3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says:' });
    await q.getByRole('button', { name: /should not use the complement/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('cumulative function only gives at most');
    await q.getByRole('button', { name: /More than 6 does not include 6/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the fourth faded example: B(18, 0.4), P(X >= 10) = 1 - P(X <= 9)
    const faded = page.locator('.worked.faded').nth(3);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('10');
    await blanks.nth(1).fill('0.1347');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('9');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(10);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the four bar charts are drawn, one bar for each value of X, with the data on each bar', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, bars] of [['binomial-eight-trials', 9], ['binomial-five-trials', 6], ['binomial-ten-trials', 11], ['binomial-which-p', 7]] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect[data-x][data-p]'), id).toHaveCount(bars);
      expect(await figure.locator('desc').textContent(), id).toContain('P(X = 0) is');
    }
    // the question chart sits inside its question, after the question text
    const q = page.locator('.q[data-type="mc"]', { hasText: 'The bar chart shows the distribution' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('the cumulative charts and number lines show which values are counted', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, hatched] of [['five-trials', 2], ['at-least', 4], ['between', 2]] as const) {
      await expect(page.locator(`svg[aria-labelledby^="binomial-${id}-t"] rect.bar-hatch[data-highlight="true"]`), id).toHaveCount(hatched);
    }
    await expect(page.locator('svg[aria-labelledby^="binomial-number-lines"] circle.pt')).toHaveCount(6 + 5 + 6 + 5);
  });

  test('X ~ B(n, p) is drawn as maths, the tilde as an operator, and read out as "X is distributed as B(..)"', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternative = await page.locator(`${FORMULA} .qtext math`).first().getAttribute('alttext');
    expect(alternative ?? '').toContain('X is distributed as B(6, 0.3)');
    expect(await page.locator(`${FORMULA} .qtext math`).first().locator('mo', { hasText: '\u223c' }).count()).toBe(1);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-when-is-a-situation-binomial$/);
    await expect(page.locator('#s-1-when-is-a-situation-binomial')).toBeVisible();
  });

  test('the A-level topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="../a-level/binomial-positive.html"]').first()).toBeVisible();
    const response = await page.request.get('/courses/a-level/binomial-positive.html');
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
      const q = await answer(page, AT_LEAST, '0.4164');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, AT_LEAST, '0.5836');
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
