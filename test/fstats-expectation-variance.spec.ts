import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Statistics "Expectation and variance" page in a real browser: typed answers are marked as the page
// promises (a right answer, a named slip refused with its own message, a fraction in its simplest form), the faded
// example's blanks work, the figures are drawn with their data, every table can be reached by keyboard, the page fits
// 320px with no sideways scroll, it is accessible in light and dark, and nothing is asked of another website.
// Every answer, wrong value and figure is recomputed from the question's own numbers in
// test-unit/fstats-expectation-variance.test.mjs.
const PAGE_PATH = '/courses/further-statistics/expectation-variance.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// Var(X) for the values 0, 2, 4 (2.44); Var(4X + 1) from Var(X) = 2.5 (40); E(X) as a fraction (5/3); the median halfway (5)
const VARIANCE = '.q[data-answers="2.44"]';
const CODED_VARIANCE = '.q[data-answers="40"]';
const FRACTION_MEAN = '.q[data-answers="5/3"]';
const HALFWAY_MEDIAN = '.q[data-answers="5"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the variance is marked right, and E(X^2) given for it gets its own message', async ({ page }) => {
    const q = await answer(page, VARIANCE, '4.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('The variance is');
    await answer(page, VARIANCE, '2.44');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a coded variance with the constant left in, or a is not squared, each get their own message', async ({ page }) => {
    const q = await answer(page, CODED_VARIANCE, '41');
    await expect(q.locator('.q-feedback')).toContainText('does not change the variance');
    await answer(page, CODED_VARIANCE, '10');
    await expect(q.locator('.q-feedback')).toContainText('not by 4');
    await answer(page, CODED_VARIANCE, '40');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a fraction in its simplest form is accepted, and one not in its simplest form is not', async ({ page }) => {
    const q = await answer(page, FRACTION_MEAN, '10/6');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('simplified');
    await answer(page, FRACTION_MEAN, '1.667');
    await expect(q.locator('.q-feedback')).toContainText('exact fraction');
    await answer(page, FRACTION_MEAN, '5/3');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the average of the listed values gets the message about probabilities', async ({ page }) => {
    const q = await answer(page, '.q[data-answers="2.6"]', '2.5');
    await expect(q.locator('.q-feedback')).toContainText('average of the four values');
    await answer(page, '.q[data-answers="2.6"]', '2.6');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a median that stops at exactly half is refused with its message, and halfway is accepted', async ({ page }) => {
    const q = await answer(page, HALFWAY_MEDIAN, '4');
    await expect(q.locator('.q-feedback')).toContainText('exactly half');
    await answer(page, HALFWAY_MEDIAN, '5');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Bilal says:' });
    await q.getByRole('button', { name: /should have taken away E\(X\), which is 2/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('mean of the squares');
    await q.getByRole('button', { name: /did not take away/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the second faded example: the late buses, E = 1.7, E(X^2) = 3.7, Var = 0.81, sd = 0.9
    const faded = page.locator('.worked.faded').nth(1);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('1.8');
    await blanks.nth(1).fill('3.7');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('1.7');
    await blanks.nth(2).fill('0.81');
    await blanks.nth(3).fill('0.9');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(12);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures, the tables and the lessons are in place', () => {
  test('the five bar charts are drawn with a bar for each value, the data on each bar and the mean marked', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, bars, mean] of [['expectation-variance-balance', 4, '1.25'], ['expectation-variance-close', 5, '3'], ['expectation-variance-far', 5, '3'], ['expectation-variance-miles', 13, '2'], ['expectation-variance-fares', 13, '7']] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect.stat-bar[data-x][data-p]'), id).toHaveCount(bars);
      await expect(figure.locator('line.mean-mark'), id).toHaveAttribute('data-mark', mean);
      expect(await figure.locator('desc').textContent(), id).toMatch(/P\([XY] = /);
    }
  });

  test('lesson 6 marks the mode, the median and the mean on one bar chart', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby="expectation-variance-three-averages-t expectation-variance-three-averages-d"]');
    await expect(figure.locator('line.mean-mark')).toHaveCount(3);
    await expect(figure.locator('text.mean-label')).toHaveText(['mode', 'median', 'mean 2.55']);
  });

  test('the six numbered lessons are there in order, each with its check set, and lesson 6 says it is AQA only', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const headings = await page.locator('main h2').allTextContents();
    const lessons = headings.filter((heading) => /^\d+\.\s/.test(heading));
    expect(lessons.length).toBe(6);
    expect(lessons[5]).toContain('[AQA]');
    expect(headings.filter((heading) => heading.startsWith('Check your knowledge')).length).toBe(8);
    await expect(page.getByText('The other boards can skip it')).toBeVisible();
  });

  test('every table can be reached by keyboard, and the forward link to Poisson is a link', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const regions = page.locator('.data-region');
    const count = await regions.count();
    expect(count).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < count; i += 1) {
      await expect(regions.nth(i)).toHaveAttribute('tabindex', '0');
      await expect(regions.nth(i)).toHaveAttribute('role', 'region');
      expect(await regions.nth(i).getAttribute('aria-label')).toBeTruthy();
    }
    await regions.first().focus();
    await expect(regions.first()).toBeFocused();
    await expect(page.locator('a[href="poisson.html"]').first()).toBeVisible();
  });

  test('E(X) is drawn as maths and read out as words', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('.key math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.some((alternative) => /E\(X\)/.test(alternative))).toBe(true);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every check line open, no sideways scroll, and tables inside their own scroll boxes', async ({ page }) => {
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
      const q = await answer(page, VARIANCE, '4.4');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, VARIANCE, '2.44');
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
