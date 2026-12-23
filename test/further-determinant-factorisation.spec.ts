import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Factorising determinants" page in a real browser: typed answers are marked as the page promises (any equal number,
// a factorised answer in any order of its factors, two values in either order), the author's own message shows for a common slip, a
// multiple-choice option (picked by its written letter, because the on-screen order is shuffled) explains itself, a "Now you finish it"
// blank is marked, a written part shows its mark scheme, the page is accessible in the states a student really sees, light and dark and
// at 320px, and nothing is asked of another website.
// The answers themselves are recomputed from the printed questions in test-unit/further-determinant-factorisation.test.mjs.
const PAGE_PATH = '/courses/further-pure/determinant-factorisation.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'determinant-factorisation.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: ReturnType<Page['locator']>, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

// the factorising question has the key (x+10)(x-5)^2; the pair question has the keys "3, 9" and "3 or 9"; the number question has the key 84;
// "best first step" is a multiple-choice question
const FACTORISE_QUESTION = '.q[data-mode="exact"][data-answers="(x+10)(x-5)^2;(x+10)(x-5)(x-5)"]';
const PAIR_QUESTION = '.q[data-answers="3, 9;3 or 9"]';
const NUMBER_QUESTION = '.q[data-answers="84"]';
const CHOICE_QUESTION = '.q[data-type="mc"]';
const CHOICE_TEXT = 'best first step';

test.describe('the Factorising determinants page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a factorised answer is right in any order of its factors, and a forgotten square gets its own message', async ({ page }) => {
    const q = page.locator(FACTORISE_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '(x+10)(x-5)');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('dropped the square');
    for (const typed of ['(x+10)(x-5)^2', '(x-5)^2(x+10)']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('two values are right in either order, and the values of the wrong unknown get their own message', async ({ page }) => {
    const q = page.locator(PAIR_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '2, -4');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('not of');
    for (const typed of ['3, 9', '9, 3', '3 or 9', '9 or 3']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a number is marked right, and the sign lost by one swap too few is named', async ({ page }) => {
    const q = page.locator(NUMBER_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '-84');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('only one swap');
    await answer(page, q, '84');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then the right one is marked', async ({ page }) => {
    const q = page.locator(CHOICE_QUESTION, { hasText: CHOICE_TEXT });
    await expect(q).toHaveCount(1);
    let wrongClicks = 0;
    for (const letter of ['A', 'B', 'C']) {
      await q.locator(`.mc button[data-letter="${letter}"]`).click();
      if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
      wrongClicks += 1;
      await expect(q.locator('.q-feedback.oops')).toBeVisible();
      await expect(q.locator('.q-feedback.oops')).not.toBeEmpty();
    }
    await expect(q).toHaveClass(/q-correct/);
    expect(wrongClicks).toBeLessThanOrEqual(2);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    // the second lesson's faded example: the blanks are 4, 15 and 60
    const faded = page.locator('.worked.faded').nth(1);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('4');
    await blanks.nth(1).fill('9');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('15');
    await blanks.nth(2).fill('60');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(blanks.nth(2)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written part shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const proof = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(proof.locator('.markscheme')).toBeHidden();
    await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(proof.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBeGreaterThanOrEqual(16);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
    await expect(page.locator('.exam-section h3', { hasText: /^Question \d/ })).toHaveCount(4);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('determinants, fractions and powers are drawn as maths and every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(400);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mtable').first()).toBeAttached();
    await expect(page.locator('main math msup').first()).toBeAttached();
  });

  test('both figures are drawn, each with a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const id of ['determinant-factorisation-before', 'determinant-factorisation-after']) {
      const figure = page.locator(`svg[aria-labelledby*="${id}"], svg#${id}`).first();
      await expect(figure, id).toBeAttached();
    }
    await expect(page.locator('main svg title')).not.toHaveCount(0);
    await expect(page.locator('main svg desc')).not.toHaveCount(0);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-row-and-column-operations$/);
    await expect(page.locator('#s-1-row-and-column-operations')).toBeVisible();
  });

  test('the topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="determinants.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/further-pure/determinants.html')).ok()).toBe(true);
  });

  test('the "How to type" list comes before the first typed question, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type').boundingBox())!.y;
    const firstTyped = (await page.locator('.q[data-answers]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(firstTyped);
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open', async ({ page }) => {
    test.setTimeout(150_000);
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

  test('every worked solution, hint and mark scheme fits a 320px screen without sideways scrolling', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    await page.addStyleTag({ content: '.solution,.markscheme,.ladder,.wrong{display:block !important}' });
    await page.locator('details').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(NUMBER_QUESTION);
      await answer(page, q, '-84');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, q, '84');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(CHOICE_QUESTION, { hasText: CHOICE_TEXT });
      for (const letter of ['A', 'B', 'C']) {
        await q.locator(`.mc button[data-letter="${letter}"]`).click();
        if (await q.locator('.q-feedback.oops').isVisible()) break;
        if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
      }
      const proof = page.locator('.exam-section .q[data-type="show"]').first();
      await proof.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: an option and a mark scheme`).toEqual([]);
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
