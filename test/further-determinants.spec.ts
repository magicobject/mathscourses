import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Determinants" page in a real browser: typed numbers, lists of values and grids are marked as the page
// promises, the author's own messages show for the common slips, a multiple-choice option explains itself, a written answer
// shows its mark scheme, the page is accessible in the states a student really sees (hints, wrong-answer messages, the recap,
// the "check my answer" lines), light and dark and at 320px, and nothing is asked of another website.
// The answers themselves are recomputed in test-unit/further-determinants.test.mjs.
const PAGE_PATH = '/courses/further-pure/determinants.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'determinants.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

/** Type a matrix into the grid of question `q`, row by row, then press Check. */
async function fillAndCheck(q: Locator, rows: string[][]) {
  for (let r = 0; r < rows.length; r += 1) {
    for (let c = 0; c < rows[r].length; c += 1) await q.getByLabel(`Row ${r + 1}, column ${c + 1}`, { exact: true }).fill(rows[r][c]);
  }
  await q.getByRole('button', { name: 'Check' }).click();
}

// the determinant of the matrix with rows 5, 2 and 3, 4 (14)
const ONE_NUMBER = '.q[data-answers="14"]';
// the two values of k that make the matrix with rows k, 9 and 1, k singular (3 and -3)
const TWO_VALUES = '.q[data-answers="3, -3;-3, 3;3 or -3;-3 or 3"]';
// the matrix of the enlargement that multiplies area by 16
const ENLARGEMENT_GRID = '.q[data-answers="4, 0 | 0, 4"]';

test.describe('the Determinants page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('a number is marked right, and the author\'s message shows for the common slips', async ({ page }) => {
    const q = page.locator(ONE_NUMBER).first();
    await q.getByLabel('Your answer').fill('-14');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('other way round');
    await q.getByLabel('Your answer').fill('26');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('added the two products');
    await q.getByLabel('Your answer').fill('14');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('an unknown is marked, and taking the wrong number away gets its message', async ({ page }) => {
    const q = page.locator('.q[data-answers="4"]', { hasText: 'has determinant 14' }).first();
    await q.getByLabel('Your answer').fill('1.6');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('took 6 away');
    await q.getByLabel('Your answer').fill('4');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('two values are marked right in either order and with "or", and the squares-not-roots slip gets its message', async ({ page }) => {
    const q = page.locator(TWO_VALUES).first();
    await q.getByLabel('Your answer').fill('9, -9');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('square root');
    await q.getByLabel('Your answer').fill('3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).not.toHaveClass(/q-correct/);
    for (const typedAnswer of ['-3, 3', '3 or -3']) {
      await q.getByLabel('Your answer').fill(typedAnswer);
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q, typedAnswer).toHaveClass(/q-correct/);
      await reloadFresh(page);
    }
  });

  test('a 2 by 2 grid is marked, and using the area scale factor in place of the scale factor gets its message', async ({ page }) => {
    const q = page.locator(ENLARGEMENT_GRID).first();
    await fillAndCheck(q, [['16', '0'], ['0', '16']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('square root');
    await fillAndCheck(q, [['4', '0'], ['0', '4']]);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(4);
  });

  test('a grid answer with a negative entry is marked, and the wrong-axis reflection gets its message', async ({ page }) => {
    const q = page.locator('.q[data-answers="2, 0 | 0, -2"]').first();
    await fillAndCheck(q, [['-2', '0'], ['0', '2']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('reflection in the y-axis');
    await fillAndCheck(q, [['2', '0'], ['0', '-2']]);
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question explains a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says' });
    await q.getByRole('button', { name: /Nothing: the determinant is 2/ }).click();
    await expect(q.locator('.q-feedback.oops')).toContainText('not 2');
    await q.getByRole('button', { name: /multiplied along the rows/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a question with a figure shows it, with a title and a description, and the area can be read from it', async ({ page }) => {
    const q = page.locator('.q', { hasText: 'The figure shows the unit square' });
    await expect(q.locator('figure svg')).toBeVisible();
    await expect(q.locator('figure svg title')).toHaveText('The unit square and its image under a transformation');
    await q.getByLabel('Your answer').fill('5');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('second product');
    await q.getByLabel('Your answer').fill('7');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await expect(blanks).toHaveCount(3);
    await blanks.nth(0).fill('8');
    await blanks.nth(1).fill('3');
    await blanks.nth(2).fill('11');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('-3');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(blanks.nth(2)).toHaveClass(/blank-right/);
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

test.describe('the maths and figures are drawn and the page is navigable', () => {
  test('every equation has a plain-text alternative, and matrices, determinants and fractions are drawn as such', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const alternatives = await page.locator('main math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.length).toBeGreaterThan(500);
    expect(alternatives.filter((text) => text.trim() === '')).toEqual([]);
    expect(alternatives.some((text) => text.includes('matrix with rows'))).toBe(true);
    expect(alternatives.some((text) => text.includes('determinant of the matrix with rows'))).toBe(true);
    await expect(page.locator('main math mtable').first()).toBeAttached();
    await expect(page.locator('main math mfrac').first()).toBeAttached();
  });

  test('every grid has one named box for each entry of its answer', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const shapes = await page.locator('.q[data-mode="matrix"]').evaluateAll((nodes) => nodes.map((node) => ({
      rows: Number((node as HTMLElement).dataset.rows),
      cols: Number((node as HTMLElement).dataset.cols),
      boxes: node.querySelectorAll('input.mx-cell').length,
    })));
    expect(shapes.length).toBe(2);
    for (const shape of shapes) expect(shape.boxes, JSON.stringify(shape)).toBe(shape.rows * shape.cols);
  });

  test('every figure has a title and a description', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const figures = await page.locator('main figure svg').evaluateAll((nodes) => nodes.map((node) => ({
      title: node.querySelector('title')?.textContent ?? '',
      description: node.querySelector('desc')?.textContent ?? '',
    })));
    expect(figures.length).toBe(7);
    for (const figure of figures) {
      expect(figure.title.length).toBeGreaterThan(0);
      expect(figure.description.length).toBeGreaterThan(0);
    }
  });

  test('"Skip to the lesson" goes to the first lesson heading', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await page.getByRole('link', { name: 'Skip to the lesson' }).click();
    await expect(page).toHaveURL(/#s-1-the-2-by-2-determinant$/);
    await expect(page.locator('#s-1-the-2-by-2-determinant')).toBeVisible();
  });

  test('the topic it builds on is linked and opens', async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('a[href="matrix-transformations.html"]').first()).toBeVisible();
    expect((await page.request.get('/courses/further-pure/matrix-transformations.html')).ok()).toBe(true);
  });

  test('the "How to type a matrix answer" list comes before the first grid, Tab goes along a row, and no id is used twice', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const boxTop = (await page.locator('#how-to-type-matrix').boundingBox())!.y;
    const gridTop = (await page.locator('.q[data-mode="matrix"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(gridTop);
    const grid = page.locator(ENLARGEMENT_GRID).first();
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
      await q.getByLabel('Your answer').fill('9, -9');
      await q.getByRole('button', { name: 'Check' }).click();
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await q.getByLabel('Your answer').fill('3, -3');
      await q.getByRole('button', { name: 'Check' }).click();
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('after a wrong grid answer and a right one, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(ENLARGEMENT_GRID).first();
      await fillAndCheck(q, [['16', '0'], ['0', '16']]);
      expect(await violations(page), `${scheme}: wrong grid answer`).toEqual([]);
      await fillAndCheck(q, [['4', '0'], ['0', '4']]);
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right grid answer`).toEqual([]);
    }
  });

  test('after a wrong multiple-choice option and a revealed mark scheme, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator('.q[data-type="mc"]', { hasText: 'Ana says' });
      await q.getByRole('button', { name: /Nothing: the determinant is 2/ }).click();
      const written = page.locator('.exam-section .q[data-type="show"]').first();
      await written.getByRole('button', { name: /show me the mark scheme/ }).click();
      expect(await violations(page), `${scheme}: wrong option and a mark scheme`).toEqual([]);
    }
  });

  test('a 2 by 2 grid fits a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const grid = page.locator('.q[data-rows="2"][data-cols="2"]').first();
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

test.describe('the figures are legible', () => {
  // for every text element of each figure: no other text box overlaps it, and no sampled point of any line or arrow lies inside it
  for (const figureId of ['determinants-cross-out', 'determinants-dissection']) {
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
