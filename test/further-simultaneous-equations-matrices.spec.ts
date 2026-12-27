import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Simultaneous equations with matrices" page in a real browser: typed numbers, lists of values, columns and
// grids (2 by 2 and 3 by 3, with fractions) are marked as the page promises, the author's own messages show for the common
// slips, a multiple-choice option explains itself, a written answer shows its mark scheme, the page is accessible in the states
// a student really sees, light and dark and at 320px, and nothing is asked of another website. The answers themselves are
// recomputed in test-unit/further-simultaneous-equations-matrices.test.mjs.
const PAGE_PATH = '/courses/further-pure/simultaneous-equations-matrices.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'simultaneous-equations-matrices.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

/** Type a grid into the question `q`, row by row, then press Check. */
async function fillAndCheck(q: Locator, rows: string[][]) {
  for (let r = 0; r < rows.length; r += 1) {
    for (let c = 0; c < rows[r].length; c += 1) await q.getByLabel(`Row ${r + 1}, column ${c + 1}`, { exact: true }).fill(rows[r][c]);
  }
  await q.getByRole('button', { name: 'Check' }).click();
}

// the values of k that make kx+3y=1 and 12x+ky=2 have no unique solution (6 and -6)
const TWO_VALUES = '.q[data-answers="6, -6;-6, 6;6 or -6;-6 or 6"]';
// the solution of 3x+y=1 and 2x+4y=3, a column of two fractions
const FRACTION_COLUMN = '.q[data-answers="1/10 | 7/10"]';
// the solution of three equations, a column of three numbers
const THREE_COLUMN = '.q[data-answers="1 | 3 | -1"]';
// the 3 by 3 matrix of coefficients of x+y+z=6, 2y-z=1 and x-3z=-4
const THREE_BY_THREE = '.q[data-answers="1, 1, 1 | 0, 2, -1 | 1, 0, -3"]';
// the 2 by 2 matrix of coefficients after rearranging y=2x-1 and 3x+y=9
const SIMPLE_GRID = '.q[data-answers="-2, 1 | 3, 1"]';

test.describe('the Simultaneous equations page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('two values of k are marked right in either order and with "or", and the squaring slip gets its message', async ({ page }) => {
    const q = page.locator(TWO_VALUES).first();
    await q.getByLabel('Your answer').fill('36');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('square root of 36');
    await q.getByLabel('Your answer').fill('6');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    for (const typedAnswer of ['-6, 6', '6 or -6']) {
      await q.getByLabel('Your answer').fill(typedAnswer);
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q, typedAnswer).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a column of fractions is marked, and leaving out the division by the determinant gets its message', async ({ page }) => {
    const q = page.locator(FRACTION_COLUMN).first();
    await expect(q.locator('input.mx-cell')).toHaveCount(2);
    await fillAndCheck(q, [['1'], ['7']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('left out the division by the determinant');
    await fillAndCheck(q, [['1/10'], ['7/10']]);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(2);
  });

  test('a column of three numbers is marked, and using the matrix in place of its inverse gets its message', async ({ page }) => {
    const q = page.locator(THREE_COLUMN).first();
    await expect(q.locator('input.mx-cell')).toHaveCount(3);
    await fillAndCheck(q, [['4'], ['5'], ['3']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('use the inverse of');
    await fillAndCheck(q, [['1'], ['3'], ['-1']]);
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a 3 by 3 grid is marked, and giving a missing unknown a coefficient of 1 gets its message', async ({ page }) => {
    const q = page.locator(THREE_BY_THREE).first();
    await expect(q.locator('input.mx-cell')).toHaveCount(9);
    await fillAndCheck(q, [['1', '1', '1'], ['1', '2', '-1'], ['1', '1', '-3']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('A missing unknown has coefficient 0');
    await fillAndCheck(q, [['1', '1', '1'], ['0', '2', '-1'], ['1', '0', '-3']]);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(9);
  });

  test('a 2 by 2 grid is marked right', async ({ page }) => {
    const q = page.locator(SIMPLE_GRID).first();
    await fillAndCheck(q, [['2', '-1'], ['3', '1']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await fillAndCheck(q, [['-2', '1'], ['3', '1']]);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(4);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which pair of equations is the matrix equation' }).first();
    await q.getByRole('button').filter({ has: page.locator('math[alttext="2x + 3y = 5"]') }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('down the columns');
    await q.getByRole('button').filter({ has: page.locator('math[alttext="2x - y = 5"]') }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a spot-the-mistake question names the slip in the right option', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Dev says' });
    await q.getByRole('button', { name: /He is right/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('satisfy both equations at once');
    await q.getByRole('button', { name: /checked only one equation/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await expect(blanks).toHaveCount(3);
    await blanks.nth(0).fill('5');
    await blanks.nth(1).fill('3');
    await blanks.nth(2).fill('-1');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('-3');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written answer shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const written = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(written.locator('.markscheme')).toBeHidden();
    await written.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(written.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(14);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the maths is drawn and the page is navigable', () => {
  test('every equation has a plain-text alternative, and matrices, inverses and fractions are drawn as such', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(800);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    expect(alternatives.some((text) => text.includes('matrix with rows'))).toBe(true);
    expect(alternatives.some((text) => text.includes('to the power of minus 1'))).toBe(true);
    await expect(page.locator('main math mtable').first()).toBeAttached();
    await expect(page.locator('main math mfrac').first()).toBeAttached();
  });

  test('every grid has one named box for each entry of its answer, in 2 by 2, 3 by 3 and columns', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const shapes = await page.locator('.q[data-mode="matrix"]').evaluateAll((nodes) => nodes.map((node) => ({
      rows: Number((node as HTMLElement).dataset.rows),
      cols: Number((node as HTMLElement).dataset.cols),
      boxes: node.querySelectorAll('input.mx-cell').length,
    })));
    expect(shapes.length).toBeGreaterThan(30);
    for (const shape of shapes) expect(shape.boxes, JSON.stringify(shape)).toBe(shape.rows * shape.cols);
    expect(shapes.some((shape) => shape.rows === 3 && shape.cols === 3)).toBe(true);
    expect(shapes.some((shape) => shape.rows === 3 && shape.cols === 1)).toBe(true);
  });

  test('the three pictures of two lines are drawn, each with a title and a description, and fit a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const figures = await page.locator('main figure svg').evaluateAll((nodes) => nodes.map((node) => ({
      title: node.querySelector('title')?.textContent ?? '',
      description: node.querySelector('desc')?.textContent ?? '',
      right: node.getBoundingClientRect().right,
    })));
    expect(figures.length).toBe(3);
    for (const figure of figures) {
      expect(figure.title.length).toBeGreaterThan(0);
      expect(figure.description.length).toBeGreaterThan(0);
      expect(figure.right).toBeLessThanOrEqual(320);
    }
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-from-equations-to-a-matrix-equation$/);
    await expect(page.locator('#s-1-from-equations-to-a-matrix-equation')).toBeVisible();
  });

  test('the topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="matrix-inverses.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/further-pure/matrix-inverses.html')).ok()).toBe(true);
  });

  test('the "How to type a matrix answer" list comes before the first grid, Tab goes along a row, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type-matrix').boundingBox())!.y;
    const gridTop = (await page.locator('.q[data-mode="matrix"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(gridTop);
    const grid = page.locator(SIMPLE_GRID).first();
    await grid.getByLabel('Row 1, column 1', { exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(grid.getByLabel('Row 1, column 2', { exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(grid.getByLabel('Row 2, column 2', { exact: true })).toBeFocused();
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
      const q = page.locator(TWO_VALUES).first();
      await q.getByLabel('Your answer').fill('36');
      await q.getByRole('button', { name: 'Check' }).click();
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await q.getByLabel('Your answer').fill('6, -6');
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong column answer and a right one, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(FRACTION_COLUMN).first();
      await fillAndCheck(q, [['1'], ['7']]);
      expect(await violations(page), `${scheme}: wrong column answer`).toEqual([]);
      await fillAndCheck(q, [['1/10'], ['7/10']]);
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right column answer`).toEqual([]);
    }
  });

  test('after a wrong 3 by 3 grid answer and a right one, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(THREE_BY_THREE).first();
      await fillAndCheck(q, [['1', '1', '1'], ['1', '2', '-1'], ['1', '1', '-3']]);
      expect(await violations(page), `${scheme}: wrong 3 by 3 answer`).toEqual([]);
      await fillAndCheck(q, [['1', '1', '1'], ['0', '2', '-1'], ['1', '0', '-3']]);
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right 3 by 3 answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-type="mc"]', { hasText: 'Dev says' });
      await q.getByRole('button', { name: /He is right/ }).click();
      const written = page.locator('.exam-section .q[data-type="show"]').first();
      await written.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: wrong option and a mark scheme`).toEqual([]);
    }
  });

  test('a 2 by 2 grid and a 3 by 3 grid fit a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    for (const selector of ['.q[data-rows="2"][data-cols="2"]', '.q[data-rows="3"][data-cols="3"]']) {
      const grid = page.locator(selector).first();
      await grid.scrollIntoViewIfNeeded();
      const box = (await grid.locator('input.mx-cell').last().boundingBox())!;
      expect(box.x + box.width, selector).toBeLessThanOrEqual(320);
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
