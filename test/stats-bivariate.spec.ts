import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Scatter diagrams and correlation" page in a real browser: typed answers are marked as the page
// promises, the author's own messages show for the common slips, the scatter diagrams carry their data (and the given
// regression line its a and b), the page is accessible in the states a student sees (light and dark, at 320px, after a
// wrong answer and a hint), and nothing is asked of another website. The answers themselves are recomputed in
// test-unit/stats-bivariate.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/bivariate.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'bivariate.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// The gas prediction (291), the Oxford air-frost prediction from the data set (8.7) and the Flip it intercept (59.3).
const GAS = '.q[data-answers="291"]';
const FROST = '.q[data-answers="8.7"]';
const INTERCEPT = '.q[data-answers="59.3"]';

test.describe('the Scatter diagrams and correlation page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a prediction from a falling line: the sign slip and the unrounded value get their own messages, then the right one', async ({ page }) => {
    const q = page.locator(GAS);
    await q.getByLabel('Your answer').fill('532.9');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('take 120.9 away from 412');
    await q.getByLabel('Your answer').fill('291.1');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('3 significant figures');
    await q.getByLabel('Your answer').fill('291');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the data-set prediction is marked right to 1 decimal place, and the gradient part alone gets its message', async ({ page }) => {
    const q = page.locator(FROST);
    await q.getByLabel('Your answer').fill('7.3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('gradient part only');
    await q.getByLabel('Your answer').fill('8.7');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the intercept from two predictions: the gradient given instead gets its own message', async ({ page }) => {
    const q = page.locator(INTERCEPT);
    await q.getByLabel('Your answer').fill('-1.2');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('That is the gradient');
    await q.getByLabel('Your answer').fill('59.3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question on a scatter diagram explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'charge left in a battery' });
    await q.getByRole('button', { name: /^r = 0\.99/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('the correlation is negative');
    await q.getByRole('button', { name: /^r = .0\.99/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('25.8');
    await blanks.nth(1).fill('25.8');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('34.2');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written exam part shows its mark scheme on request, and every mark scheme uses M, A or B marks', async ({ page }) => {
    const q = page.locator('.q[data-type="show"]', { hasText: 'proves that more sunlight causes more growth' });
    await q.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(q.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(8);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the scatter diagrams carry their data', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the cafe diagram has its 10 days, and the second copy carries the given line y = -14.2 + 2.76x', async ({ page }) => {
    const cafe = page.locator('svg[aria-labelledby^="bivariate-cafe-t"]');
    await expect(cafe).toHaveAttribute('data-figure', 'scatter');
    await expect(cafe.locator('circle.pt')).toHaveCount(10);
    await expect(cafe.locator('circle.pt[data-x="22"]')).toHaveAttribute('data-y', '44');
    const withLine = page.locator('svg[aria-labelledby^="bivariate-cafe-line"]');
    await expect(withLine.locator('[data-line-a]')).toHaveAttribute('data-line-a', '-14.2');
    await expect(withLine.locator('[data-line-b]')).toHaveAttribute('data-line-b', '2.76');
    await expect(withLine.locator('.given-line')).toHaveCount(1);
  });

  test('every question figure is a scatter diagram with its points, and none names the kind of correlation', async ({ page }) => {
    const counts: Record<string, number> = { 'bivariate-apples': 12, 'bivariate-houses': 12, 'bivariate-fertiliser': 11, 'bivariate-battery': 10, 'bivariate-revision': 10 };
    for (const [id, count] of Object.entries(counts)) {
      const figure = page.locator(`svg[aria-labelledby^="${id}-t"]`);
      await expect(figure.locator('circle.pt')).toHaveCount(count);
      const words = `${await figure.locator('title').textContent()} ${await figure.locator('desc').textContent()}`;
      expect(words, id).not.toMatch(/correlation|positive|negative|curve/i);
    }
  });

  test('the July figure has 60 points from the data set, and the data-set links work', async ({ page }) => {
    const figure = page.locator('svg[aria-labelledby^="bivariate-july-two-stations"]');
    await expect(figure.locator('circle.pt[data-x]')).toHaveCount(30); // Oxford
    await expect(figure.locator('rect.pt-open[data-x]')).toHaveCount(30); // Lerwick
    await expect(figure.locator('circle.pt[data-x="303.7"]')).toHaveAttribute('data-y', '27.1');
    const response = await page.request.get('/courses/a-level-statistics/data-set.html');
    expect(response.ok()).toBe(true);
    expect(await page.locator('main a[href="data-set.html"]').count()).toBeGreaterThanOrEqual(3);
  });

  test('"Skip to the lesson" goes to the first lesson heading, and no id is used twice', async ({ page }) => {
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-explanatory-and-response-variables$/);
    await expect(page.locator('#s-1-explanatory-and-response-variables')).toBeVisible();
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
      const q = page.locator(GAS);
      await q.getByLabel('Your answer').fill('532.9');
      await q.getByRole('button', { name: 'Check' }).click();
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await q.getByLabel('Your answer').fill('291');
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
