import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Pure "Three equations, three planes" page in a real browser: typed numbers, a column of three and a 3 by 3 grid are marked as
// the page promises, the author's own messages show for the common slips (a calculator left in radians, the sine for the cosine, the
// forgotten factor of one seventh, a lost minus sign in the matrix), a multiple-choice option explains itself, a written answer shows
// its mark scheme, the seven 3-D figures are drawn with their descriptions, the page is accessible in the states a student really
// sees, light and dark and at 320px, and nothing is asked of another website. The answers themselves are recomputed in
// test-unit/further-three-planes.test.mjs.
const PAGE_PATH = '/courses/further-pure/three-planes.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'three-planes.html'), 'utf8');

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
async function typeAndCheck(q: Locator, answer: string) {
  await q.getByLabel('Your answer').fill(answer);
  await q.getByRole('button', { name: 'Check' }).click();
}

// the acute angle between two planes, in degrees: 58.5 (the exam question)
const PLANE_ANGLE = '.q[data-answers="58.5"]';
// the solution of the exam system, a column of three
const POINT_COLUMN = '.q[data-answers="1 | 2 | 3"]';
// the matrix of coefficients of lesson 1, a 3 by 3 grid
const COEFFICIENT_GRID = '.q[data-mode="matrix"][data-cols="3"]';

test.describe('the Three planes page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('an angle is marked, a calculator left in radians gets its message, and so does using the sine', async ({ page }) => {
    const q = page.locator(PLANE_ANGLE).first();
    await typeAndCheck(q, '1');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('calculator was in radians');
    await typeAndCheck(q, '31.5');
    await expect(q.locator('.q-feedback')).toContainText('You used the sine');
    await typeAndCheck(q, '58.5');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a column of three is marked, and forgetting the factor of one seventh gets its message', async ({ page }) => {
    const q = page.locator(POINT_COLUMN).first();
    await expect(q.locator('input.mx-cell')).toHaveCount(3);
    await fillAndCheck(q, [['7'], ['14'], ['21']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('You forgot the factor');
    await fillAndCheck(q, [['1'], ['2'], ['3']]);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(3);
  });

  test('a 3 by 3 grid is marked, and losing a minus sign gets its message', async ({ page }) => {
    const q = page.locator(COEFFICIENT_GRID).first();
    await expect(q.locator('input.mx-cell')).toHaveCount(9);
    await fillAndCheck(q, [['1', '2', '1'], ['2', '-1', '3'], ['1', '-3', '0']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('lost the minus sign');
    await fillAndCheck(q, [['1', '2', '-1'], ['2', '-1', '3'], ['1', '-3', '0']]);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(9);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
    await q.getByRole('button', { name: /He is right: .* means a line of solutions/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('Infinitely many solutions happen when the last equation is');
    await q.getByRole('button', { name: /is a false statement, so no point satisfies the equations/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await expect(blanks).toHaveCount(3);
    await blanks.nth(0).fill('2');
    await blanks.nth(1).fill('2');
    await blanks.nth(2).fill('4');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(2)).toHaveClass(/blank-wrong/);
    await blanks.nth(2).fill('6');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(2)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a written answer shows its mark scheme when asked, and every exam part has one with M, A or B marks', async ({ page }) => {
    const written = page.locator('.exam-section .q[data-type="show"]').first();
    await expect(written.locator('.markscheme')).toBeHidden();
    await written.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(written.locator('.markscheme')).toBeVisible();
    const schemes = await page.locator('.exam-section .markscheme').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(schemes.length).toBe(15);
    for (const scheme of schemes) expect(scheme).toMatch(/\b[MAB]1\b/);
  });
});

test.describe('the maths and the figures are drawn and the page is navigable', () => {
  test('every equation has a plain-text alternative, and column vectors, determinants and fractions are drawn as such', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(400);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    expect(alternatives.some((text) => text.includes('column vector'))).toBe(true);
    await expect(page.locator('main math mtable').first()).toBeAttached();
    await expect(page.locator('main math mfrac').first()).toBeAttached();
  });

  test('the seven figures are drawn, each with a title and a description, and the question figure does not name the answer', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figures = page.locator('main figure svg[role="img"]');
    await expect(figures).toHaveCount(7);
    const words = await figures.evaluateAll((nodes) => nodes.map((node) => ({
      title: node.querySelector('title')?.textContent ?? '',
      desc: node.querySelector('desc')?.textContent ?? '',
      edges: node.querySelectorAll('line.line').length,
    })));
    for (const figure of words) {
      expect(figure.title.length).toBeGreaterThan(10);
      expect(figure.desc.length).toBeGreaterThan(80);
      expect(figure.edges).toBeGreaterThanOrEqual(12);
    }
    const questionFigures = page.locator('.q figure svg[role="img"]');
    await expect(questionFigures).toHaveCount(1);
    for (const text of await questionFigures.evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''))) {
      expect(text).not.toMatch(/prism|sheaf|parallel|perpendicular|never meet|do not meet|no common|single point/i);
    }
  });

  test('every grid has one named box for each entry of its answer, a column of three or a 3 by 3', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const shapes = await page.locator('.q[data-mode="matrix"]').evaluateAll((nodes) => nodes.map((node) => ({
      rows: Number((node as HTMLElement).dataset.rows),
      cols: Number((node as HTMLElement).dataset.cols),
      boxes: node.querySelectorAll('input.mx-cell').length,
    })));
    expect(shapes.length).toBeGreaterThan(8);
    for (const shape of shapes) {
      expect(shape.boxes, JSON.stringify(shape)).toBe(shape.rows * shape.cols);
      expect(shape.rows).toBe(3);
      expect([1, 3]).toContain(shape.cols);
    }
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-three-equations-make-three-planes$/);
    await expect(page.locator('#s-1-three-equations-make-three-planes')).toBeVisible();
  });

  test('the "How to type a matrix answer" list comes before the first grid, the arrow keys move between boxes, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type-matrix').boundingBox())!.y;
    const gridTop = (await page.locator('.q[data-mode="matrix"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(gridTop);
    const grid = page.locator(POINT_COLUMN).first();
    await grid.getByLabel('Row 1, column 1', { exact: true }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(grid.getByLabel('Row 2, column 1', { exact: true })).toBeFocused();
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open', async ({ page }) => {
    test.setTimeout(240_000);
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
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    await page.addStyleTag({ content: '.solution,.markscheme,.ladder,.wrong{display:block !important}' });
    await page.locator('details').evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('open', '')));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('after a wrong answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(240_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(PLANE_ANGLE).first();
      await typeAndCheck(q, '31.5');
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await typeAndCheck(q, '58.5');
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong grid answer and a right one, in light and dark', async ({ page }) => {
    test.setTimeout(240_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(COEFFICIENT_GRID).first();
      await fillAndCheck(q, [['1', '2', '1'], ['2', '-1', '3'], ['1', '-3', '0']]);
      expect(await violations(page), `${scheme}: wrong grid answer`).toEqual([]);
      await fillAndCheck(q, [['1', '2', '-1'], ['2', '-1', '3'], ['1', '-3', '0']]);
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right grid answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(240_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-type="mc"]', { hasText: 'Ben says' });
      await q.getByRole('button', { name: /He is right: .* means a line of solutions/ }).click();
      const written = page.locator('.exam-section .q[data-type="show"]').first();
      await written.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: wrong option and a mark scheme`).toEqual([]);
    }
  });

  test('a 3 by 3 grid fits a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const grid = page.locator(COEFFICIENT_GRID).first();
    await grid.scrollIntoViewIfNeeded();
    const box = (await grid.locator('input.mx-cell').last().boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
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
