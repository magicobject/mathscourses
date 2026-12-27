import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Populations and samples" page in a real browser: typed answers are marked as the page promises, the
// author's own messages show for the common slips, the two figures drawn from the practice data set carry their data,
// the page is accessible in the states a student sees (light and dark, at 320px, after a wrong answer and a hint), and
// nothing is asked of another website. The answers themselves are recomputed in test-unit/stats-sampling.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/sampling.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'sampling.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// The Tiree random-digits sample (mean 147.9), the stratified zone question (17) and the fourth sheep (33).
const TIREE = '.q[data-answers="147.9"]';
const ZONE = '.q[data-answers="17"]';
const SHEEP = '.q[data-answers="33"]';

test.describe('the Populations and samples page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right mean from the data set is marked right', async ({ page }) => {
    const q = page.locator(TIREE);
    await q.getByLabel('Your answer').fill('147.9');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the total given for the mean, and an unrounded mean, get their own messages', async ({ page }) => {
    const q = page.locator(TIREE);
    await q.getByLabel('Your answer').fill('591.7');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('Divide it by 4');
    await q.getByLabel('Your answer').fill('147.925');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('1 decimal place');
  });

  test('a stratified share cut off instead of rounded gets its own message, then the right one is marked right', async ({ page }) => {
    const q = page.locator(ZONE);
    await q.getByLabel('Your answer').fill('16');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('rounds to the nearest whole number');
    await q.getByLabel('Your answer').fill('17');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a repeated random number given as a member gets its own message', async ({ page }) => {
    const q = page.locator(SHEEP);
    await q.getByLabel('Your answer').fill('09');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('already been chosen');
  });

  test('a fraction in its simplest form is needed', async ({ page }) => {
    const q = page.locator('.q[data-answers="1/40"]');
    await q.getByLabel('Your answer').fill('15/600');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('simplest form');
    await q.getByLabel('Your answer').fill('1/40');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'every 24th row, starting at row 10' });
    await q.getByRole('button', { name: /^September/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('counting from row 1');
    await q.getByRole('button', { name: /^October/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('89325');
    await blanks.nth(1).fill('30');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('75');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written exam part shows its mark scheme on request, and every mark scheme uses M, A or B marks', async ({ page }) => {
    const q = page.locator('.q[data-type="show"]', { hasText: 'Comment on the claim' });
    await q.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(q.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(9);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the data-set table carry their data', () => {
  test('the six July sample means are drawn as six points, with the mean of all 30 Julys as a line', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby^="sampling-july-means"]');
    await expect(figure).toHaveAttribute('data-figure', 'scatter');
    const points = await figure.locator('circle.pt').evaluateAll((nodes) => nodes.map((n) => [Number(n.getAttribute('data-x')), Number(n.getAttribute('data-y'))]));
    expect(points).toEqual([[1991, 22.74], [1992, 22.26], [1993, 22.4], [1994, 24.12], [1995, 23.82], [1996, 22.96]]);
    await expect(figure.locator('[data-line-a]')).toHaveAttribute('data-line-a', '23.05');
    await expect(figure.locator('[data-line-b]')).toHaveAttribute('data-line-b', '0');
  });

  test('the Oxford cycle figure has one point for each of the first 24 rows', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby^="sampling-oxford-cycle"]');
    const rows = await figure.locator('circle.pt').evaluateAll((nodes) => nodes.map((n) => Number(n.getAttribute('data-x'))));
    expect(rows).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    await expect(figure.locator('circle.pt[data-x="7"]')).toHaveAttribute('data-y', '22.2');
  });

  test('the grids of numbered units ring the members each method chooses', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, chosen] of [['systematic-start-3', 4], ['systematic-start-7', 4], ['stratified-grid', 5], ['cluster-one-stage', 12], ['cluster-two-stage', 4]] as const) {
      await expect(page.locator(`svg[aria-labelledby^="sampling-${id}-t"] .unit[data-chosen="true"]`), id).toHaveCount(chosen);
    }
  });

  test('the Tiree table has a row for each of the 30 Januaries, and links to the data-set page work', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('#tiree-january tbody tr')).toHaveCount(30);
    const response = await page.request.get('/courses/a-level-statistics/data-set.html');
    expect(response.ok()).toBe(true);
    expect(await page.locator('main a[href="data-set.html"]').count()).toBeGreaterThanOrEqual(3);
  });

  test('"Skip to the lesson" goes to the first lesson heading, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-populations-censuses-and-samples$/);
    await expect(page.locator('#s-1-populations-censuses-and-samples')).toBeVisible();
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
      const q = page.locator(ZONE);
      await q.getByLabel('Your answer').fill('16');
      await q.getByRole('button', { name: 'Check' }).click();
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await q.getByLabel('Your answer').fill('17');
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
