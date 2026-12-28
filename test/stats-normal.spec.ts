import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "The normal distribution" page in a real browser: typed answers are marked as the page promises
// (a correctly rounded answer is right, a value rounded differently is not, and where a table route rounds
// differently both are right), the author's own messages show for the common slips (the variance used as the
// standard deviation, the wrong side of the curve, the lost minus sign), the histograms and normal curves are drawn
// with their data, the page is accessible in the states a student sees, light and dark and at 320px, and nothing is
// asked of another website.
// Every answer, wrong value and figure is recomputed in test-unit/stats-normal.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/normal.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'normal.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// N(40, 9), P(X < 45.1); N(120, 100), P(X > 133); N(7.4, 0.25), P(6.8 < X < 8.1), where a table gives 0.8041;
// N(3.2, 0.04), the z-value of 2.86; the exam's points of inflection of N(14.8, 0.64)
const LESS = '.q[data-answers="0.9554"]';
const MORE = '.q[data-answers="0.0968"]';
const TABLE_ROUTE = '.q[data-answers="0.8042;0.8041"]';
const NEGATIVE_Z = '.q[data-answers="-1.7"]';
const TWO_VALUES = '.q[data-answers="14 and 15.6"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the normal page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 4 decimal places is marked right', async ({ page }) => {
    await expect(await answer(page, LESS, '0.9554')).toHaveClass(/q-correct/);
  });

  test('a value rounded to a different accuracy is not marked right', async ({ page }) => {
    await expect(await answer(page, LESS, '0.955')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, LESS, '0.95543')).not.toHaveClass(/q-correct/);
  });

  test('the variance used as the standard deviation gets its own message', async ({ page }) => {
    const q = await answer(page, LESS, '0.7145');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('9 is the variance');
  });

  test('the wrong side of the curve gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, MORE, '0.9032');
    await expect(q.locator('.q-feedback')).toContainText('area on the right');
    await answer(page, MORE, '0.0968');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('where a table rounds differently, both the calculator and the table answer are right', async ({ page }) => {
    await expect(await answer(page, TABLE_ROUTE, '0.8042')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, TABLE_ROUTE, '0.8041')).toHaveClass(/q-correct/);
    await openFresh(page, PAGE_PATH);
    await expect(await answer(page, TABLE_ROUTE, '0.804')).not.toHaveClass(/q-correct/);
  });

  test('a z-value without its minus sign gets its own message', async ({ page }) => {
    const q = await answer(page, NEGATIVE_Z, '1.7');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('below the mean');
    await answer(page, NEGATIVE_Z, '-1.7');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('two values are right in either order, and one value alone is not', async ({ page }) => {
    await expect(await answer(page, TWO_VALUES, '14')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, TWO_VALUES, '15.6 and 14')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Gus says:' });
    await q.getByRole('button', { name: /should not take the area away from 1/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('right for more than 39');
    await q.getByRole('button', { name: /divided by the variance, 25/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: Y ~ N(36, 9), the standard deviation, the left point of inflection, and 3 sigma above
    const faded = page.locator('.worked.faded').nth(0);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('9');
    await blanks.nth(1).fill('33');
    await blanks.nth(2).fill('45');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('3');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(9);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the three histograms are drawn, one bar for each class, with the data on each bar', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, bars] of [['normal-rice-histogram', 12], ['normal-leaves-histogram', 6], ['normal-oxford-rain', 9]] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect.stat-bar[data-lo][data-hi][data-f]'), id).toHaveCount(bars);
      expect(await figure.locator('desc').textContent(), id).toContain('The frequencies are');
    }
    // the question histogram sits inside its question, after the question text
    const q = page.locator('.q[data-type="mc"]', { hasText: 'monthly rainfall at Oxford' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('the normal curves carry their mean and standard deviation, the points of inflection and the shaded areas', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curve = page.locator('svg[aria-labelledby="normal-rice-curve-t normal-rice-curve-d"]');
    await expect(curve).toHaveAttribute('data-mu', '1005');
    await expect(curve).toHaveAttribute('data-sigma', '4');
    await expect(curve.locator('circle.inflection[data-x="1001"]')).toHaveCount(1);
    await expect(curve.locator('circle.inflection[data-x="1009"]')).toHaveCount(1);
    const between = page.locator('svg[aria-labelledby="normal-rice-between-t normal-rice-between-d"]');
    await expect(between.locator('g.shaded-region[data-from="998"][data-to="1008"]')).toHaveCount(1);
    const standard = page.locator('svg[aria-labelledby="normal-standard-shaded-t normal-standard-shaded-d"]');
    await expect(standard).toHaveAttribute('data-mu', '0');
    await expect(standard).toHaveAttribute('data-sigma', '1');
    await expect(standard.locator('g.shaded-region[data-from="-0.84"]')).toHaveCount(1);
  });

  test('X ~ N(mu, sigma squared) is drawn as maths and read out as "is distributed as"', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternative = await page.locator(`${LESS} .qtext math`).first().getAttribute('alttext');
    expect(alternative ?? '').toBe('X is distributed as N(40, 9)');
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-shape-of-the-normal-curve$/);
    await expect(page.locator('#s-1-the-shape-of-the-normal-curve')).toBeVisible();
  });

  test('the A-level topic it builds on and the practice data set are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const href of ['../a-level/curve-sketching.html', 'data-set.html']) {
      await expect(page.locator(`a[href="${servedHref(`${href}`, () => true)}"]`).first(), href).toBeVisible();
    }
    for (const path of ['/courses/a-level/curve-sketching.html', '/courses/a-level-statistics/data-set.html']) {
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
      const q = await answer(page, MORE, '0.4483');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, MORE, '0.0968');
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
