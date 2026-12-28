import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Testing correlation" page in a real browser: typed answers are marked as the page promises (a
// critical value read from the table is right, the neighbouring column gets its own message; a value from logarithms
// to 3 significant figures is right and one from the wrong base is not), the author's own messages show for the common
// slips, the table of critical values and the five scatter diagrams are drawn with their data, the page is accessible
// in the states a student sees, light and dark and at 320px, and nothing is asked of another website.
// Every table entry, decision, p-value, data-set value and key is recomputed in
// test-unit/stats-hypothesis-correlation.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/hypothesis-correlation.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'hypothesis-correlation.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// 18 pairs, one-tailed 2.5%; 20 pairs, two-tailed 10%; y = a x^n with log y = 0.36 + 1.8 log x
const ONE_TAILED = '.q[data-answers="0.4683"]';
const TWO_TAILED = '.q[data-answers="0.3783"]';
const POWER_MODEL = '.q[data-answers="2.29"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the correlation testing page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a critical value from the next column gets its own message, then the right one is marked right', async ({ page }) => {
    const q = await answer(page, ONE_TAILED, '0.4000');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('That is the one-tailed 5% column');
    await answer(page, ONE_TAILED, '0.4683');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('halving a two-tailed level twice gets its own message', async ({ page }) => {
    const q = await answer(page, TWO_TAILED, '0.4438');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('you halved the level twice');
    await answer(page, TWO_TAILED, '0.3783');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a constant from the wrong base of logarithm is refused with a reason, and 3 significant figures is right', async ({ page }) => {
    const q = await answer(page, POWER_MODEL, '1.43');
    await expect(q.locator('.q-feedback')).toContainText('On this page');
    await expect(await answer(page, POWER_MODEL, '2.3')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, POWER_MODEL, '2.29')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Isla says:' });
    await q.getByRole('button', { name: /She should use the row for 20 pairs/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('The slip is the column');
    await q.getByRole('button', { name: /two-tailed 10% value/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: 25 pairs, two-tailed at 5% and at 1%
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0.3365');
    await blanks.nth(1).fill('0.5052');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('0.3961');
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

test.describe('the table, the figures and the notation are drawn', () => {
  test('the table of critical values has 12 rows of 4 values under column headers, in a scrolling region', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const region = page.getByRole('region', { name: /critical values of the product-moment correlation coefficient/i });
    await expect(region).toHaveAttribute('tabindex', '0');
    const table = region.locator('table#critical-values');
    await expect(table.locator('tbody tr')).toHaveCount(12);
    await expect(table.locator('tbody tr td:first-child')).toHaveText(['6', '8', '10', '12', '14', '16', '18', '20', '25', '30', '40', '50']);
    await expect(table.locator('thead th[scope="col"]')).toHaveCount(5);
    await expect(table.locator('tbody tr').nth(2).locator('td').first()).toHaveText('10');
    await expect(table.locator('tbody tr').nth(2).locator('td').nth(1)).toHaveText('0.5494');
  });

  test('the five scatter diagrams are drawn from their pairs, and the log graph carries its given line', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, points] of [['hypothesis-correlation-runners', 10], ['hypothesis-correlation-lerwick-october', 30], ['hypothesis-correlation-fish-curve', 7], ['hypothesis-correlation-fish-logs', 7], ['hypothesis-correlation-ponds', 12]] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('circle.pt[data-x][data-y]'), id).toHaveCount(points);
    }
    await expect(page.locator('svg[aria-labelledby="hypothesis-correlation-fish-logs-t hypothesis-correlation-fish-logs-d"] g[data-line-a="-1.82"][data-line-b="2.92"]')).toHaveCount(1);
    // the question figure sits inside its question, after the question text
    const q = page.locator('.q[data-type="mc"]', { hasText: 'dragonfly species seen at 12 ponds' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('rho and H0 are drawn as maths and read out', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator(`${ONE_TAILED} .qtext math`).evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives).toContain('H sub 0');
    expect(alternatives.join(' | ')).toMatch(/rho|\u03c1/);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-hypotheses-for-a-correlation-test$/);
    await expect(page.locator('#s-1-hypotheses-for-a-correlation-test')).toBeVisible();
  });

  test('the topics it builds on and the data set are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const target of ['hypothesis-binomial.html', 'bivariate.html', 'data-set.html', '../a-level/exponentials-logs.html', '../a-level/exp-modelling.html']) {
      await expect(page.locator(`main a[href="${servedHref(`${target}`, () => true)}"]`).first()).toBeVisible();
      const response = await page.request.get(new URL(target, `http://localhost${PAGE_PATH}`).pathname);
      expect(response.ok(), target).toBe(true);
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
      const q = await answer(page, TWO_TAILED, '0.4438');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, TWO_TAILED, '0.3783');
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
