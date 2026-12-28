import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Eigenvalues and eigenvectors" page in a real browser: typed numbers are marked as the page promises, a list of
// eigenvalues is right in either order, an eigenvector typed in the grid is right in any listed non-zero multiple, the author's own
// message shows for a common slip, a multiple-choice option (picked by its written letter, because the on-screen order is shuffled)
// explains itself, a "Now you finish it" blank is marked, a written part shows its mark scheme, the figure has no label crossed by a
// line or another label, the page is accessible in the states a student really sees, light and dark and at 320px, and nothing is
// asked of another website.
// The answers themselves are recomputed from the printed questions in test-unit/further-eigenvalues-eigenvectors.test.mjs.
const PAGE_PATH = '/courses/further-pure/eigenvalues-eigenvectors.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'eigenvalues-eigenvectors.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

async function answer(page: Page, question: Locator, typed: string) {
  await question.getByLabel('Your answer').fill(typed);
  await question.getByRole('button', { name: 'Check' }).click();
}

/** Type a column of numbers into the grid of question `q`, then press Check. */
async function fillColumn(q: Locator, entries: string[]) {
  for (let row = 0; row < entries.length; row += 1) await q.getByLabel(`Row ${row + 1}, column 1`, { exact: true }).fill(entries[row]);
  await q.getByRole('button', { name: 'Check' }).click();
}

// "Find the larger eigenvalue of the matrix with rows 5, 6 and 1, 4" has the key 7; the exam eigenvalue question has the keys "2, 9" and
// "2 or 9"; the exam eigenvector for the eigenvalue 2 of the matrix with rows 11, 3 and -6, 0 is (1, -3) and every listed multiple of it;
// the first multiple-choice question asks which vector is an eigenvector
const NUMBER_QUESTION = '.q[data-answers="7"][data-mode="value"]';
const LIST_QUESTION = '.q[data-answers="2, 9;9, 2;2 or 9;9 or 2"]';
const VECTOR_QUESTION = '.q[data-mode="matrix"][data-rows="2"][data-cols="1"][data-answers^="1 | -3;"]';
const CHOICE_QUESTION = '.q[data-type="mc"]';
const CHOICE_TEXT = 'Which of these is an eigenvector';

test.describe('the Eigenvalues and eigenvectors page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a number is marked right, and the diagonal entry given in place of an eigenvalue is named', async ({ page }) => {
    const q = page.locator(NUMBER_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '5');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('larger number on the diagonal');
    await answer(page, q, '7');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('two eigenvalues are right in either order, and their opposites get their own message', async ({ page }) => {
    const q = page.locator(LIST_QUESTION);
    await expect(q).toHaveCount(1);
    await answer(page, q, '-2, -9');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('the sign it has inside its bracket');
    for (const typed of ['2, 9', '9, 2', '2 or 9', '9 or 2']) {
      await answer(page, q, typed);
      await expect(q, typed).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('an eigenvector is right in any listed multiple, and the numbers of the equation as the vector are named', async ({ page }) => {
    const q = page.locator(VECTOR_QUESTION);
    await expect(q).toHaveCount(1);
    await fillColumn(q, ['3', '1']);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('do not satisfy it');
    for (const entries of [['1', '-3'], ['-2', '6'], ['3', '-9'], ['1/2', '-3/2']]) {
      await fillColumn(q, entries);
      await expect(q, entries.join(',')).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
    await fillColumn(q, ['0', '0']);
    await expect(q).not.toHaveClass(/q-correct/);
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
    // the first lesson's faded example: the first entry of the product is 3, the second is -3, and the eigenvalue is 3
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('3');
    await blanks.nth(1).fill('9');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('-3');
    await blanks.nth(2).fill('3');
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
  test('matrices, fractions and powers are drawn as maths and every equation has a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(400);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    await expect(page.locator('main math mtable').first()).toBeAttached();
    await expect(page.locator('main math msup').first()).toBeAttached();
  });

  test('the figure is drawn, with a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('svg[aria-labelledby^="eigenvalues-eigenvectors-lines-t "]')).toHaveCount(1);
    await expect(page.locator('main svg title')).not.toHaveCount(0);
    await expect(page.locator('main svg desc')).not.toHaveCount(0);
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-what-an-eigenvector-is$/);
    await expect(page.locator('#s-1-what-an-eigenvector-is')).toBeVisible();
  });

  test('the three topics it builds on are linked and open', async ({ page }) => {
    await page.goto(PAGE_PATH);
    for (const prerequisite of ['matrix-inverses', 'invariant-points-lines', 'three-planes']) {
      await expect(page.locator(`a[href="${servedHref(`${prerequisite}`, () => true)}"]`).first()).toBeVisible();
      expect((await page.request.get(`/courses/further-pure/${prerequisite}.html`)).ok(), prerequisite).toBe(true);
    }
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

test.describe('the figures are legible', () => {
  // for every text element of each figure: no other text box overlaps it, and no sampled point of any line or curve lies inside it
  for (const figureId of ['eigenvalues-eigenvectors-lines', 'eigenvalues-eigenvectors-mirror', 'eigenvalues-eigenvectors-zero']) {
    for (const viewport of [{ width: 1280, height: 800 }, { width: 320, height: 640 }]) {
      test(`${figureId}: no label touches a line, a curve or another label at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(PAGE_PATH);
        const figure = page.locator(`svg[aria-labelledby^="${figureId}-t "]`);
        await expect(figure).toHaveCount(1);
        await figure.scrollIntoViewIfNeeded();
        await figure.screenshot({ path: test.info().outputPath(`${figureId}-${viewport.width}.png`) });
        const problems = await figure.evaluate((svg) => {
          const boxes = [...svg.querySelectorAll('text')].map((node) => {
            const box = (node as SVGTextElement).getBBox();
            return { words: node.textContent ?? '', left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
          });
          const found: string[] = [];
          boxes.forEach((box, index) => boxes.slice(index + 1).forEach((other) => {
            if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom) found.push(`"${box.words}" overlaps "${other.words}"`);
          }));
          for (const geometry of svg.querySelectorAll('path, line:not(.grid)')) { // the light grid runs behind every tick number by design
            const shape = geometry as SVGGeometryElement;
            const length = shape.getTotalLength();
            for (let step = 0; step <= 600; step += 1) {
              const point = shape.getPointAtLength((length * step) / 600);
              for (const box of boxes) {
                if (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom) found.push(`"${box.words}" is crossed by a ${shape.getAttribute('class') ?? shape.tagName} near ${Math.round(point.x / 40) * 40},${Math.round(point.y / 40) * 40}`);
              }
            }
          }
          return [...new Set(found)];
        });
        expect(problems).toEqual([]);
      });
    }
  }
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
      await answer(page, q, '5');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await answer(page, q, '7');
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

// Owner decision, 9 Dec 2026: a grid entry exactly equal to the key is right whichever way it is written.
// The eigenvector of (9, -6; 4, -1) for the eigenvalue 5 is (3, 2), so (3/4, 1/2) is a listed multiple.
const HALF_MULTIPLE_QUESTION = '.q[data-mode="matrix"][data-rows="2"][data-cols="1"][data-answers^="3 | 2;6 | 4;"]';

test.describe('the Eigenvalues and eigenvectors grid accepts an exactly equal decimal', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('0.75 and 0.5 are right where the key is 3/4 and 1/2, and so is 2/4, with no "different form" message', async ({ page }) => {
    const q = page.locator(HALF_MULTIPLE_QUESTION);
    await expect(q).toHaveCount(1);
    await fillColumn(q, ['0.75', '0.5']);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).not.toContainText('different form');
    await reloadFresh(page);
    await fillColumn(page.locator(HALF_MULTIPLE_QUESTION), ['3/4', '2/4']);
    await expect(page.locator(HALF_MULTIPLE_QUESTION)).toHaveClass(/q-correct/);
  });

  test('a rounded decimal is not right', async ({ page }) => {
    const q = page.locator(HALF_MULTIPLE_QUESTION);
    await fillColumn(q, ['0.75', '0.51']);
    await expect(q).not.toHaveClass(/q-correct/);
  });
});
