import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Statistics "The normal approximation to the binomial" page in a real browser: typed answers are marked as the
// page promises (a correctly rounded answer is right, a value rounded differently is not, and where a table route
// rounds differently both are right), the author's own messages show for the common slips (no continuity correction,
// the boundary moved the wrong way, the approximation given where the exact value is asked, P(Y = a) = 0), the bar
// charts and the normal curve are drawn with their data, the page is accessible in the states a student sees, light
// and dark and at 320px, and nothing is asked of another website.
// Every answer, wrong value and figure is recomputed in test-unit/stats-normal-binomial.test.mjs.
const PAGE_PATH = '/courses/a-level-statistics/normal-binomial.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-statistics', 'normal-binomial.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

// B(80, 0.55), P(X <= 48), where a table gives 0.8438; B(150, 0.18), P(X > 31); B(90, 0.45), the exact P(X <= 37);
// B(120, 0.5), P(X = 63); the exam's p and n from N(57, 39.9)
const AT_MOST = '.q[data-answers="0.8441;0.8438"]';
const MORE_THAN = '.q[data-answers="0.1694;0.1685"]';
const EXACT = '.q[data-answers="0.2633"]';
const EXACTLY = '.q[data-answers="0.0626;0.0617"]';
const PAIR = '.q[data-answers="0.3 and 190"]';

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the normal approximation page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the answer to 4 decimal places is marked right, and a value rounded differently is not', async ({ page }) => {
    await expect(await answer(page, AT_MOST, '0.844')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, AT_MOST, '0.84406')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, AT_MOST, '0.8441')).toHaveClass(/q-correct/);
  });

  test('where a table rounds differently, the table answer is right too', async ({ page }) => {
    await expect(await answer(page, AT_MOST, '0.8438')).toHaveClass(/q-correct/);
  });

  test('no continuity correction gets its own message', async ({ page }) => {
    const q = await answer(page, AT_MOST, '0.8157');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('no continuity correction');
  });

  test('the boundary moved the wrong way gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, MORE_THAN, '0.2285');
    await expect(q.locator('.q-feedback')).toContainText('More than 31 starts at 32');
    await answer(page, MORE_THAN, '0.1694');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the approximation given where the exact value is asked gets its own message', async ({ page }) => {
    const q = await answer(page, EXACT, '0.2625');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('asks for the exact value');
    await answer(page, EXACT, '0.2633');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a single value of a continuous variable gets its own message', async ({ page }) => {
    const q = await answer(page, EXACTLY, '0');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('62.5 to 63.5');
  });

  test('two values are right in either order, and one value alone is not', async ({ page }) => {
    await expect(await answer(page, PAIR, '190')).not.toHaveClass(/q-correct/);
    await expect(await answer(page, PAIR, '190 and 0.3')).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says:' });
    await q.getByRole('button', { name: /There should be no continuity correction/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('counts in whole numbers');
    await q.getByRole('button', { name: /should be less than 72\.5/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the first faded example: B(75, 0.2), its mean, variance and standard deviation
    const faded = page.locator('.worked.faded').nth(0);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('15');
    await blanks.nth(1).fill('3.46');
    await blanks.nth(2).fill('3.46');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('12');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(7);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures and the notation are drawn', () => {
  test('the four bar charts are drawn, one bar for each count, with the data on each bar', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const [id, bars] of [['normal-binomial-symmetric', 17], ['normal-binomial-skewed', 17], ['normal-binomial-at-most-bars', 17], ['normal-binomial-which-fit', 25]] as const) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      await expect(figure.locator('rect[data-x][data-p]'), id).toHaveCount(bars);
      expect(await figure.locator('desc').textContent(), id).toContain('The heights are');
    }
    // P(X <= 7): exactly the bars at 0 to 7 are hatched
    const atMost = page.locator('svg[aria-labelledby="normal-binomial-at-most-bars-t normal-binomial-at-most-bars-d"]');
    await expect(atMost.locator('rect[data-highlight="true"]')).toHaveCount(8);
    await expect(atMost.locator('rect[data-highlight="true"][data-x="7"]')).toHaveCount(1);
    await expect(atMost.locator('rect[data-highlight="true"][data-x="8"]')).toHaveCount(0);
    // the question chart sits inside its question, after the question text
    const q = page.locator('.q[data-type="mc"]', { hasText: 'binomial distribution with 24 trials' });
    await expect(q.locator('.qtext + figure.qfig-lg svg')).toHaveCount(1);
  });

  test('the normal curve carries its mean and standard deviation and the hatched area', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const curve = page.locator('svg[aria-labelledby="normal-binomial-at-most-curve-t normal-binomial-at-most-curve-d"]');
    await expect(curve).toHaveAttribute('data-mu', '8');
    await expect(curve).toHaveAttribute('data-sigma', '2');
    await expect(curve.locator('g.shaded-region[data-to="7.5"]')).toHaveCount(1);
  });

  test('X ~ B(n, p) and Y ~ N(mu, sigma squared) are drawn as maths and read out as "is distributed as"', async ({ page }) => {
    await page.goto(PAGE_PATH);
    expect(await page.locator(`${AT_MOST} .qtext math`).first().getAttribute('alttext')).toBe('X is distributed as B(80, 0.55)');
    const ytext = await page.locator('.q[data-answers="52.5"] .qtext math').nth(1).getAttribute('alttext');
    expect(ytext ?? '').toMatch(/^Y is distributed as N\(/);
  });

  test('the continuity-correction table has a header row and a header for each row, and scrolls on its own', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const region = page.getByRole('region', { name: 'Table of the continuity correction for each kind of inequality' });
    await expect(region).toHaveAttribute('tabindex', '0');
    await expect(region.locator('th[scope="col"]')).toHaveCount(3);
    await expect(region.locator('th[scope="row"]')).toHaveCount(6);
  });

  test('"Skip to the lesson" goes to the first lesson heading, and the Why it works link to its heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-variance-of-a-binomial-distributio$/);
    await expect(page.locator('#s-1-the-variance-of-a-binomial-distributio')).toBeVisible();
    await page.locator('a[href="#s-why-it-works"]:not(.roadmap a):not(.explain-back)').click(); // the in-text link, not the plan's "Also on this page" copy or the Explain the idea box's "Look again" links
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
      const q = await answer(page, MORE_THAN, '0.8306');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, MORE_THAN, '0.1694');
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
