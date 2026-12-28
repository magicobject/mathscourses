import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "Hypothesis tests with the binomial" page in a real browser: typed answers are marked as the page
// promises (a correctly rounded p-value is right, one rounded differently is not; a two-tailed critical region is
// accepted in either order), the author's own messages show for the common slips (a tail that leaves out the observed
// value, a critical value one too low, a whole level in each tail), the three critical-region charts are drawn with
// their data and their hatched bars, the page is accessible in the states a student sees, light and dark and at 320px,
// and nothing is asked of another website.
// Every answer, wrong value, critical region and figure is recomputed from n and p in
// test-unit/stats-hypothesis-binomial.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/hypothesis-binomial.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'hypothesis-binomial.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// B(18, 0.3), the p-value P(X >= 9); B(15, 0.4), the upper critical value at 5%; B(35, 0.2), the two-tailed region at 10%
const P_VALUE = '.q[data-answers="0.0596"]';
const CRITICAL_VALUE = '.q[data-answers="10"]';
const TWO_TAILED = '.q[data-answers="2 and 12"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the hypothesis testing page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the p-value to 4 decimal places is marked right, and one rounded differently is not', async ({ page }) => {
    await expect(await answer(page, P_VALUE, '0.06')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, P_VALUE, '0.05959')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, P_VALUE, '0.0596')).toHaveClass(/q-correct/);
  });

  test('a tail that leaves out the observed value gets its own message', async ({ page }) => {
    const q = await answer(page, P_VALUE, '0.021');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('it leaves out 9 itself');
  });

  test('a critical value one too low gets its own message, then the right one is marked right', async ({ page }) => {
    const q = await answer(page, CRITICAL_VALUE, '9');
    await expect(q.locator('.q-feedback')).toContainText('so 9 is not in the critical region');
    await answer(page, CRITICAL_VALUE, '10');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a two-tailed region is accepted in either order, and the whole level in each tail gets its own message', async ({ page }) => {
    const q = await answer(page, TWO_TAILED, '3 and 11');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('You put 10% in each tail');
    await answer(page, TWO_TAILED, '12 and 2');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Gina says:' });
    await q.getByRole('button', { name: /She should use the probability of at most 14/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('the upper tail is right');
    await q.getByRole('button', { name: /one minus the probability of at most 13/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the second faded example: B(30, 0.4), P(X >= 17) = 1 - P(X <= 16)
    const faded = page.locator('.worked.faded').nth(1);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('17');
    await blanks.nth(1).fill('0.0481');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('16');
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
  test('the three charts are drawn, one bar for each value of X, with the critical region hatched and labelled', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, bars, critical] of [['hypothesis-binomial-coin-region', 21, 6], ['hypothesis-binomial-dice-regions', 31, 23], ['hypothesis-binomial-which-level', 13, 5]] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect[data-x][data-p]'), id).toHaveCount(bars);
      await expect(figure.locator('rect.bar-hatch[data-highlight="true"]'), id).toHaveCount(critical);
      await expect(figure.locator('text[data-region-label]').first(), id).toHaveText('critical region');
      expect(await figure.locator('desc').textContent(), id).toContain('are the critical region');
    }
    // the question chart sits inside its question, after the question text
    const q = page.locator('.q[data-type="mc"]', { hasText: 'The hatched bars show the critical region' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('the p-value charts hatch 15 alone, then 15 to 20', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, hatched] of [['one-bar', 1], ['p-value', 6]] as const) {
      await expect(page.locator(`svg[aria-labelledby^="hypothesis-binomial-${id}-t"] rect.bar-hatch[data-highlight="true"]`), id).toHaveCount(hatched);
    }
  });

  test('H0 and X sim B(n, p) are drawn as maths and read out', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator(`${P_VALUE} .qtext math`).evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives).toContain('H sub 0');
    expect(alternatives.join(' | ')).toContain('X is distributed as B(18, 0.3)');
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-hypotheses-and-the-language-of-a-test$/);
    await expect(page.locator('#s-1-hypotheses-and-the-language-of-a-test')).toBeVisible();
  });

  test('the two topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const target of ['binomial.html', 'sampling.html']) {
      await expect(page.locator(`main a[href="${servedHref(`${target}`, () => true)}"]`).first()).toBeVisible();
      const response = await page.request.get(`/courses/a-level-statistics/${target}`);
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
      const q = await answer(page, P_VALUE, '0.9404');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, P_VALUE, '0.0596');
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
