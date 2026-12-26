import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh, reloadFresh } from './support/reload-fresh';

// The Further Pure "Matrices" page in a real browser: the grids mark answers as the page promises, the author's own messages show
// for the common slips, the page is accessible in the states a student really sees (hints, wrong-answer messages, the recap,
// the "check my answer" lines), light and dark and at 320px, and nothing is asked of another website. The answers themselves
// are recomputed in test-unit/further-matrices-arithmetic.test.mjs.
const PAGE_PATH = '/courses/further-pure/matrices-arithmetic.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'matrices-arithmetic.html'), 'utf8');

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

// A + B, with A = (3, -1; 0, 2) and B = (1, 4; -2, 5)
const SUM = '.q[data-answers="4, 3 | -2, 7"]';
// AB with A = (2, 1; -1, 3) and B = (4, 0; 1, -2)
const PRODUCT = '.q[data-answers="9, -2 | -1, -6"]';
// BA with A = (2, 1; 0, 1) and B = (1, 0; 3, 2)
const REVERSED = '.q[data-answers="2, 1 | 6, 5"]';

test.describe('the Matrices page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right matrix is marked right, and every box is marked', async ({ page }) => {
    const q = page.locator(SUM);
    await fillAndCheck(q, [['4', '3'], ['-2', '7']]);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(4);
  });

  test('the product with the entries multiplied one by one gets its own message', async ({ page }) => {
    const q = page.locator(PRODUCT);
    await fillAndCheck(q, [['8', '0'], ['-1', '-6']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('matching entries');
  });

  test('BA given where AB was worked out is named as such', async ({ page }) => {
    const q = page.locator(REVERSED);
    await fillAndCheck(q, [['5', '2'], ['3', '2']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('That is AB');
  });

  test('a half is right as 1/2, as 0.5 and as 2/4, but 0.33 is not right', async ({ page }) => {
    const q = page.locator('.q[data-answers^="2, 1/2 | -1, 3"]');
    await fillAndCheck(q, [['2', '1/2'], ['-1', '3']]);
    await expect(q).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await fillAndCheck(q, [['2', '0.5'], ['-1', '3']]);
    await expect(q).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await fillAndCheck(q, [['2', '2/4'], ['-1', '3']]);
    await expect(q).toHaveClass(/q-correct/);
    await reloadFresh(page);
    await fillAndCheck(q, [['2', '0.33'], ['-1', '3']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-wrong')).toHaveCount(1);
  });

  test('an answer with a letter in it is right in either order of the sum', async ({ page }) => {
    const q = page.locator('.exam-section .q[data-answers^="4+k, k | 1, k+1"]');
    await fillAndCheck(q, [['k+4', 'k'], ['1', '1+k']]);
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a one-column answer is a grid of one column', async ({ page }) => {
    const q = page.locator('.q[data-answers="1 | 24"]');
    await expect(q.getByLabel('Row 2, column 1', { exact: true })).toBeVisible();
    await expect(q.getByLabel('Row 1, column 2', { exact: true })).toHaveCount(0);
    await fillAndCheck(q, [['1'], ['24']]);
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a question about whether a product is defined is multiple choice, with a reason for a wrong option', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'R has order' }).filter({ hasText: 'S has order' });
    await q.getByRole('button', { name: /defined and has order/ }).first().click();
    await expect(q.locator('.q-feedback')).toContainText('middle numbers');
    await q.getByRole('button', { name: /not defined/ }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a typed number marks right, and a slip gets a message', async ({ page }) => {
    const q = page.locator('.q[data-answers="4"]', { hasText: 'How many columns does B have' });
    await q.getByLabel('Your answer').fill('3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('number of rows');
    await q.getByLabel('Your answer').fill('4');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').nth(1);
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('6');
    await blanks.nth(1).fill('9');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('3');
    await blanks.nth(2).fill('-1');
    await blanks.nth(3).fill('4');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });
});

test.describe('the matrices are drawn and the grids fit the answers', () => {
  test('a matrix in a question is drawn as a table with a plain-text alternative', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const q = page.locator(SUM);
    await expect(q.locator('.qtext math mtable')).toHaveCount(2);
    const alternatives = await q.locator('.qtext math').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('alttext') ?? ''));
    expect(alternatives.join(' ')).toContain('matrix with rows (3, -1) and (0, 2)');
    expect(alternatives.join(' ')).toContain('matrix with rows (1, 4) and (-2, 5)');
  });

  test('every grid has one named box for each entry of its answer', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const shapes = await page.locator('.q[data-mode="matrix"]').evaluateAll((nodes) => nodes.map((node) => ({
      rows: Number((node as HTMLElement).dataset.rows),
      cols: Number((node as HTMLElement).dataset.cols),
      boxes: node.querySelectorAll('input.mx-cell').length,
    })));
    expect(shapes.length).toBeGreaterThanOrEqual(35);
    for (const shape of shapes) expect(shape.boxes, JSON.stringify(shape)).toBe(shape.rows * shape.cols);
  });

  test('the "How to type a matrix answer" list comes before the first grid, and Tab goes along a row', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const box = page.locator('#how-to-type-matrix');
    await expect(box.locator('li').first()).toBeVisible();
    const boxTop = (await box.boundingBox())!.y;
    const gridTop = (await page.locator('.q[data-mode="matrix"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(gridTop);
    const q = page.locator(SUM);
    await q.getByLabel('Row 1, column 1', { exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(q.getByLabel('Row 1, column 2', { exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(q.getByLabel('Row 2, column 2', { exact: true })).toBeFocused();
  });

  test('no id is used twice on the page', async () => {
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the page is accessible in the states a student sees', () => {
  test('light, dark and 320px wide, with the recap and every faded example open', async ({ page }) => {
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

  test('after a wrong grid answer, a hint, and a right answer, in light and dark', async ({ page }) => {
    test.setTimeout(150_000);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openFresh(page, PAGE_PATH);
      const q = page.locator(PRODUCT);
      await fillAndCheck(q, [['8', '0'], ['-1', '-6']]);
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await fillAndCheck(q, [['9', '-2'], ['-1', '-6']]);
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('a 3 by 3 grid fits a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const grid = page.locator('.q[data-rows="3"][data-cols="3"]').first();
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
  for (const figureId of ['matrices-arithmetic-row-column', 'matrices-arithmetic-orders']) {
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
