import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Mechanics "Units and modelling" page in a real browser: typed answers are marked as the page promises, the
// author's own messages show for the common slips (g taken as 10, a mass left in grams, the wrong way round for
// km/h and m/s), the eight figures are drawn with their data, the page is accessible in the states a student sees,
// light and dark and at 320px, and nothing is asked of another website.
// Every answer, wrong value and figure is recomputed in test-unit/mech-units-modelling.test.mjs.
const PAGE_PATH = '/courses/a-level-mechanics/units-modelling.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'a-level-mechanics', 'units-modelling.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

const WEIGHT_OF_GIRL = '.q[data-answers="392"]'; // mass 40 kg
const SUGAR_IN_GRAMS = '.q[data-answers="5.88"]'; // mass 600 grams
const KM_TO_M = '.q[data-answers="30"]'; // 108 km/h
const ROUNDED_SPEED = '.q[data-answers="104"]'; // 29 m/s to 3 significant figures

async function answer(page: Page, selector: string, typed: string) {
  const q = page.locator(selector);
  await q.getByLabel('Your answer').fill(typed);
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

test.describe('the units page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the weight of a 40 kg girl is marked right', async ({ page }) => {
    await expect(await answer(page, WEIGHT_OF_GIRL, '392')).toHaveClass(/q-correct/);
  });

  test('g taken as 10 gets its own message and is not marked right', async ({ page }) => {
    const q = await answer(page, WEIGHT_OF_GIRL, '400');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('g = 10');
  });

  test('a mass left in grams gets its own message', async ({ page }) => {
    const q = await answer(page, SUGAR_IN_GRAMS, '5880');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('kilograms');
  });

  test('multiplying by 3.6 where you should divide gets its own message, then the right answer is marked right', async ({ page }) => {
    const q = await answer(page, KM_TO_M, '388.8');
    await expect(q.locator('.q-feedback')).toContainText('You multiplied by 3.6');
    await answer(page, KM_TO_M, '30');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a value rounded to a different accuracy is not marked right', async ({ page }) => {
    const q = await answer(page, ROUNDED_SPEED, '104.4');
    await expect(q).not.toHaveClass(/q-correct/);
    await answer(page, ROUNDED_SPEED, '104');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('the answer in terms of g is accepted as 7g, and not as a number', async ({ page }) => {
    const q = page.locator('.q[data-answers="7g;7*g"]');
    await q.getByLabel('Your answer').fill('68.6');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('leave g as a letter');
    await q.getByLabel('Your answer').fill('7g');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Mo says:' });
    await q.getByRole('button', { name: /A light string would break/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('Light does not mean the string breaks');
    await q.getByRole('button', { name: /A light string has no mass, but it can still pull/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the third faded example: 99 km/h to m/s
    const faded = page.locator('.worked.faded').nth(2);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('9900');
    await blanks.nth(1).fill('27.5');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await blanks.nth(0).fill('99000');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('every exam part shows its mark scheme in the solution, with M or B or A marks', async ({ page }) => {
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(8);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the figures are drawn', () => {
  test('each of the eight figures is on the page once, with its forces as arrows', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figures: Record<string, string[]> = {
      'units-modelling-block-on-table': ['W', 'R'],
      'units-modelling-ball-in-flight': ['W', 'v'],
      'units-modelling-light-string': ['T', 'W_A', 'W_B', 'a'],
      'units-modelling-smooth-slope': ['W', 'R'],
      'units-modelling-rough-slope': ['W', 'R', 'F'],
      'units-modelling-uniform-beam': [],
      'units-modelling-question-string': ['30 N'],
      'units-modelling-question-table': ['W', 'R', 'P', '?'],
    };
    for (const [id, labels] of Object.entries(figures)) {
      const figure = page.locator(`svg[aria-labelledby="${id}-t ${id}-d"]`);
      await expect(figure, id).toHaveCount(1);
      const drawn = await figure.locator('[data-force]').evaluateAll((nodes) => [...new Set(nodes.map((node) => node.getAttribute('data-force')))]);
      expect(drawn.sort(), id).toEqual([...labels].sort());
    }
  });

  test('a question figure sits straight after its question text', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('.q .qtext + figure.qfig-lg svg')).toHaveCount(2);
  });

  test('the ball in flight shows its motion as a dashed arrow, never as a force', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figure = page.locator('svg[aria-labelledby="units-modelling-ball-in-flight-t units-modelling-ball-in-flight-d"]');
    await expect(figure.locator('.motion-arrow')).toHaveCount(1);
    await expect(figure.locator('.force-arrow')).toHaveCount(1);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-changing-to-the-three-base-units$/);
    await expect(page.locator('#s-1-changing-to-the-three-base-units')).toBeVisible();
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
      const q = await answer(page, WEIGHT_OF_GIRL, '400');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, WEIGHT_OF_GIRL, '392');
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
