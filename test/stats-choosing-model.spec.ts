import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Choosing a distribution" page in a real browser: typed answers are marked as the page promises (a
// correctly rounded answer is right, a value rounded differently is not, and where a table route rounds differently
// both are right), the author's own messages show for the common slips (no continuity correction, the boundary moved
// the wrong way, the approximation given where the exact value is asked, a count of values one short, the complement
// of a data-set count), a multiple-choice question explains a wrong model, the bar charts, the normal curve and the
// histogram are drawn with their data, the page is accessible in the states a student sees, light and dark and at
// 320px, and nothing is asked of another website.
// Every answer, wrong value, data-set count and figure is recomputed in test-unit/stats-choosing-model.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/choosing-model.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'choosing-model.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// B(85, 0.4) approximated, P(X <= 30), where a table gives 0.2206; the advert's B(140, 0.12) approximated, P(X > 21);
// B(110, 0.25), the exact P(X >= 32); the lock code from 0 to 99, P(at least 69); the Marches at Tiree with no air
// frost, counted in the practice data set; N(118, 30.25), P(Y < 110)
const AT_MOST = '.q[data-answers="0.2192;0.2206"]';
const MORE_THAN = '.q[data-answers="0.1108;0.1112"]';
const EXACT = '.q[data-answers="0.1881"]';
const LOCK_CODE = '.q[data-answers="0.31"]';
const NO_FROST = '.q[data-answers="16"]:has-text("air frost")';
const NORMAL = '.q[data-answers="0.0729;0.0735"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the choosing a distribution page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 4 decimal places is marked right, and a value rounded differently is not', async ({ page }) => {
    await expect(await answer(page, AT_MOST, '0.219')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, AT_MOST, '0.219196')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, AT_MOST, '0.2192')).toHaveClass(/q-correct/);
  });

  test('where a table rounds differently, the table answer is right too', async ({ page }) => {
    await expect(await answer(page, AT_MOST, '0.2206')).toHaveClass(/q-correct/);
    await expect(await answer(page, NORMAL, '0.0735')).toHaveClass(/q-correct/);
  });

  test('no continuity correction, and the exact value where the approximation is asked, get their own messages', async ({ page }) => {
    const q = await answer(page, AT_MOST, '0.1879');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('no continuity correction');
    await answer(page, AT_MOST, '0.2202');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('the question asks for the normal approximation');
  });

  test('the boundary moved the wrong way gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, MORE_THAN, '0.168');
    await expect(q.locator('.q-feedback')).toContainText('More than 21 starts at 22');
    await answer(page, MORE_THAN, '0.1108');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the approximation given where the exact value is asked gets its own message', async ({ page }) => {
    const q = await answer(page, EXACT, '0.1892');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('asks for the exact value');
    await answer(page, EXACT, '0.1881');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a uniform count one short, and a data-set count of the wrong rows, get their own messages', async ({ page }) => {
    const lock = await answer(page, LOCK_CODE, '0.3');
    await expect(lock).not.toHaveClass(/q-correct/);
    await expect(lock.locator('.q-feedback')).toContainText('From 69 to 99 there are 31');
    await answer(page, LOCK_CODE, '0.31');
    await expect(lock).toHaveClass(/q-correct/);
    const frost = await answer(page, NO_FROST, '14');
    await expect(frost).not.toHaveClass(/q-correct/);
    await expect(frost.locator('.q-feedback')).toContainText('at least one day of air frost');
    await answer(page, NO_FROST, '16');
    await expect(frost).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Jo says:' });
    await q.getByRole('button', { name: /40 trials are too few/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('when both conditions hold');
    await q.getByRole('button', { name: /Only 4 failures are expected/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: 60 beads, 18% red, its np, n(1 - p) and P(R <= 7)
    const faded = page.locator('.worked.faded').nth(0);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('10.8');
    await blanks.nth(1).fill('51');
    await blanks.nth(2).fill('0.1312');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('49.2');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(8);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the bar charts are drawn, one bar for each value, with the data on each bar', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, bars] of [
      ['choosing-model-uniform', 5], ['choosing-model-binomial', 13], ['choosing-model-printed-dice', 6],
      ['choosing-model-at-least', 18], ['choosing-model-flip-uniform', 4], ['choosing-model-which-chart', 7],
    ] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect[data-x][data-p]'), id).toHaveCount(bars);
    }
    // P(X >= 9) for B(17, 0.45): exactly the bars at 9 to 17 are hatched
    const atLeast = page.locator('svg[aria-labelledby="choosing-model-at-least-t choosing-model-at-least-d"]');
    await expect(atLeast.locator('rect[data-highlight="true"]')).toHaveCount(9);
    await expect(atLeast.locator('rect[data-highlight="true"][data-x="9"]')).toHaveCount(1);
    await expect(atLeast.locator('rect[data-highlight="true"][data-x="8"]')).toHaveCount(0);
    // the uniform spinner's bars are all 0.2 high
    const spinner = page.locator('svg[aria-labelledby="choosing-model-uniform-t choosing-model-uniform-d"]');
    await expect(spinner.locator('rect[data-p="0.2"]')).toHaveCount(5);
    // the question charts sit inside their questions, after the question text
    for (const words of ['made on a 3D printer', 'The chart shows a probability distribution on the whole numbers 0 to 6']) {
      const q = page.locator('.q[data-type="mc"]', { hasText: words });
      await expect(q.locator('.qtext + figure.qfig-lg svg'), words).toHaveCount(1);
    }
  });

  test('the normal curve carries its mean and standard deviation, and the histogram its classes', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curve = page.locator('svg[aria-labelledby="choosing-model-normal-t choosing-model-normal-d"]');
    await expect(curve).toHaveAttribute('data-mu', '38');
    await expect(curve).toHaveAttribute('data-sigma', '2.5');
    const histogram = page.locator('svg[aria-labelledby="choosing-model-oxford-november-t choosing-model-oxford-november-d"]');
    await expect(histogram.locator('rect.stat-bar[data-lo][data-hi][data-f][data-fd]')).toHaveCount(6);
    await expect(histogram.locator('rect.stat-bar[data-lo="11"][data-hi="12"][data-f="8"]')).toHaveCount(1);
  });

  test('X ~ B(n, p) and Y ~ N(mu, sigma squared) are drawn as maths and read out as "is distributed as"', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await page.locator(`${AT_MOST} .qtext math`).first().getAttribute('alttext')).toBe('X is distributed as B(85, 0.4)');
    const ytext = await page.locator(`${NORMAL} .qtext math`).first().getAttribute('alttext');
    expect(ytext ?? '').toMatch(/^Y is distributed as N\(/);
  });

  test('the tables have header rows and a header for each row, and scroll on their own', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [name, columns, rows] of [
      ['Table of the three models and their conditions', 4, 3],
      ['Table of which calculator function to use', 4, 5],
      ['Table of the last digits of rain_mm at Oxford', 11, 1],
    ] as const) {
      const region = page.getByRole('region', { name });
      await expect(region, name).toHaveAttribute('tabindex', '0');
      await expect(region.locator('th[scope="col"]'), name).toHaveCount(columns);
      await expect(region.locator('th[scope="row"]'), name).toHaveCount(rows);
    }
  });

  test('"Skip to the lesson" goes to the first lesson heading, and the Why it works link to its heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-uniform-binomial-or-normal$/);
    await expect(page.locator('#s-1-uniform-binomial-or-normal')).toBeVisible();
    await page.locator('a[href="#s-why-it-works"]:not(.roadmap a)').first().click();
    await expect(page.locator('#s-why-it-works')).toBeVisible();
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
      const q = await answer(page, MORE_THAN, '0.1373');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, MORE_THAN, '0.1112');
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
