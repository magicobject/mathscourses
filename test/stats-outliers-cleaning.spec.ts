import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Outliers and cleaning data" page in a real browser: typed answers are marked as the page promises, the
// author's own messages show for the common slips, the three box plots carry their data and their outliers, the two
// data-set tables have all 30 rows, the page is accessible in the states a student sees (light and dark, at 320px, after
// a wrong answer and a hint), and nothing is asked of another website. The answers themselves are recomputed in
// test-unit/stats-outliers-cleaning.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/outliers-cleaning.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'outliers-cleaning.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// The pulse-rate count (3 outliers), the watermelons' upper fence (6.25) and the Tiree February sensor mean (69.7).
const PULSES = '.q[data-answers="3"]';
const WATERMELONS = '.q[data-answers="6.25"]';
const TIREE = '.q[data-answers="69.7"]';

test.describe('the Outliers and cleaning data page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right count of outliers is marked right', async ({ page }) => {
    const q = page.locator(PULSES);
    await q.getByLabel('Your answer').fill('3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('checking only the top end gets its own message', async ({ page }) => {
    const q = page.locator(PULSES);
    await q.getByLabel('Your answer').fill('2');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Check the low end too');
  });

  test('a fence of Q3 + IQR gets its own message, then the right fence is marked right', async ({ page }) => {
    const q = page.locator(WATERMELONS);
    await q.getByLabel('Your answer').fill('5.8');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('1.5');
    await q.getByLabel('Your answer').fill('6.25');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('counting the missing year gets its own message', async ({ page }) => {
    const q = page.locator(TIREE);
    await q.getByLabel('Your answer').fill('52.275');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('counting the missing year');
    await q.getByLabel('Your answer').fill('69.7');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'members of a choir' });
    await q.getByRole('button', { name: /^At 68\.5/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('On this page the whisker ends at a real value');
    await q.getByRole('button', { name: /^At 67/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('7');
    await blanks.nth(1).fill('48');
    await blanks.nth(2).fill('23.5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('51.5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written exam part shows its mark scheme on request, and every mark scheme uses M, A or B marks', async ({ page }) => {
    const q = page.locator('.q[data-type="show"]', { hasText: 'Comment on the student' });
    await q.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(q.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(8);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the data-set tables carry their data', () => {
  const summaryOf = (page: Page, id: string) => page.locator(`svg[aria-labelledby^="${id}"]`);

  test('the cycling times box plot has its five values and one cross at 47', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = summaryOf(page, 'outliers-cleaning-commute');
    await expect(figure).toHaveAttribute('data-figure', 'boxPlot');
    const box = figure.locator('.box-plot');
    for (const [name, value] of [['min', '17'], ['q1', '19.5'], ['median', '22.5'], ['q3', '25.5'], ['max', '28']]) await expect(box).toHaveAttribute(`data-${name}`, value);
    expect(await figure.locator('.outlier').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-value')))).toEqual(['47']);
  });

  test('the clinic box plot has two crosses, and the Oxford March box plot one, at 6.3', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await summaryOf(page, 'outliers-cleaning-clinic').locator('.outlier').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-value')))).toEqual(['41', '46']);
    const march = summaryOf(page, 'outliers-cleaning-oxford-march');
    await expect(march.locator('.box-plot')).toHaveAttribute('data-q1', '10.6');
    await expect(march.locator('.box-plot')).toHaveAttribute('data-q3', '12.4');
    expect(await march.locator('.outlier').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-value')))).toEqual(['6.3']);
  });

  test('the two data-set tables have a row for each of the 30 Decembers, and links to the data-set page work', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('#oxford-december tbody tr')).toHaveCount(30);
    await expect(page.locator('#lerwick-december tbody tr')).toHaveCount(30);
    const response = await page.request.get('/courses/a-level-statistics/data-set.html');
    expect(response.ok()).toBe(true);
    expect(await page.locator('main a[href="data-set.html"]').count()).toBeGreaterThanOrEqual(4);
  });

  test('"Skip to the lesson" goes to the first lesson heading, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-outliers-by-the-1-5-iqr-rule$/);
    await expect(page.locator('#s-1-outliers-by-the-1-5-iqr-rule')).toBeVisible();
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open, and no sideways scroll', async ({ page }) => {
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
      const q = page.locator(PULSES);
      await q.getByLabel('Your answer').fill('2');
      await q.getByRole('button', { name: 'Check' }).click();
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await q.getByLabel('Your answer').fill('3');
      await q.getByRole('button', { name: 'Check' }).click();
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
