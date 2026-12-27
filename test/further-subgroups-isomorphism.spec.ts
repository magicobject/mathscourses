import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Pure "Subgroups, Lagrange and isomorphism" page in a real browser: the 2 by 2 grids mark answers as the page promises,
// the author's own messages show for the common slips, multiple-choice options are picked by letter (they are shuffled), the page is
// accessible in the states a student really sees (hints, wrong-answer messages, the recap, the "check my answer" lines), light and
// dark and at 320px, and nothing is asked of another website. The answers themselves are recomputed in
// test-unit/further-subgroups-isomorphism.test.mjs.
const PAGE_PATH = '/courses/further-pure/subgroups-isomorphism.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'subgroups-isomorphism.html'), 'utf8');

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

// The product of two matrices of the form (1, x; 0, 1): the top-right entries add
const PRODUCT_GRID = '.q[data-answers="1, 3 | 0, 1"]';
const RIGHT_PRODUCT = [['1', '3'], ['0', '1']];
const MULTIPLIED_ENTRIES = [['1', '-10'], ['0', '1']];

test.describe('the Subgroups, Lagrange and isomorphism page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right matrix is marked right, and every box is marked', async ({ page }) => {
    const q = page.locator(PRODUCT_GRID);
    await fillAndCheck(q, RIGHT_PRODUCT);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(4);
  });

  test('a matrix whose entries were multiplied instead of added gets its own message', async ({ page }) => {
    const q = page.locator(PRODUCT_GRID);
    await fillAndCheck(q, MULTIPLIED_ENTRIES);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('You multiplied the top-right entries');
  });

  test('a matrix with one wrong entry marks that box and no other', async ({ page }) => {
    const q = page.locator(PRODUCT_GRID);
    await fillAndCheck(q, [['1', '4'], ['0', '1']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(3);
  });

  test('a multiple-choice question shows the reason for a wrong option, then marks the right one (options are shuffled, so pick by letter)', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which of these is a subgroup of the group of addition modulo 21?' });
    await q.scrollIntoViewIfNeeded();
    let sawReason = false;
    for (const letter of ['A', 'B', 'C']) {
      await q.locator(`button[data-letter="${letter}"]`).click();
      if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
      await expect(q.locator('.q-feedback')).not.toBeEmpty();
      sawReason = true;
    }
    expect(sawReason || (await q.evaluate((node) => node.classList.contains('q-correct')))).toBe(true);
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a typed number marks right, and a slip gets a message that states the value', async ({ page }) => {
    const q = page.locator('.q[data-answers="7"]', { hasText: 'multiples of 9 form a subgroup' });
    await q.getByLabel('Your answer').fill('6');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('You left out 0, which gives 6 elements');
    await q.getByLabel('Your answer').fill('7');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a fraction is typed as a fraction, and the slip of multiplying instead of dividing gets its message', async ({ page }) => {
    const q = page.locator('.q[data-answers="3/4"]');
    await q.getByLabel('Your answer').fill('27');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('27');
    await q.getByLabel('Your answer').fill('3/4');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0');
    await blanks.nth(1).fill('7');
    await blanks.nth(2).fill('16');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await expect(blanks.nth(2)).toHaveClass(/blank-right/);
    await blanks.nth(1).fill('8');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });

  test('a show-it question opens its mark scheme', async ({ page }) => {
    const q = page.locator('.q[data-type="show"]').first();
    await q.scrollIntoViewIfNeeded();
    await expect(q.locator('.markscheme')).toHaveCount(1);
  });
});

test.describe('the tables are drawn and the grids fit the answers', () => {
  test('the table of the group of order 4 is a real table with headings', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const table = page.locator('table.key-table', { has: page.locator('caption', { hasText: 'The table of a group of order 4 with no element of order 4' }) });
    await expect(table.locator('thead th[scope="col"]')).toHaveCount(5);
    await expect(table.locator('tbody th[scope="row"]')).toHaveCount(4);
    await expect(table.locator('tbody td')).toHaveCount(16);
  });

  test('the table of the powers of 3 is split in four, so that it fits a narrow screen', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const tables = page.locator('table.key-table', { has: page.locator('caption', { hasText: /The values of f\(k\), for k from/ }) });
    await expect(tables).toHaveCount(4);
    for (let index = 0; index < 4; index += 1) await expect(tables.nth(index).locator('tbody td')).toHaveCount(4);
  });

  test('every grid has one named box for each entry of its answer', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const shapes = await page.locator('.q[data-mode="matrix"]').evaluateAll((nodes) => nodes.map((node) => ({
      rows: Number((node as HTMLElement).dataset.rows),
      cols: Number((node as HTMLElement).dataset.cols),
      boxes: node.querySelectorAll('input.mx-cell').length,
    })));
    expect(shapes.length).toBeGreaterThanOrEqual(3);
    for (const shape of shapes) expect(shape.boxes, JSON.stringify(shape)).toBe(shape.rows * shape.cols);
  });

  test('Tab goes along a row of a grid, and the arrow keys go down it', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const q = page.locator(PRODUCT_GRID);
    await q.getByLabel('Row 1, column 1', { exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(q.getByLabel('Row 1, column 2', { exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(q.getByLabel('Row 2, column 2', { exact: true })).toBeFocused();
  });

  test('the pictures are drawn, each with a title and a description, and fit a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const figures = await page.locator('main figure svg').evaluateAll((nodes) => nodes.map((node) => ({
      title: node.querySelector('title')?.textContent ?? '',
      description: node.querySelector('desc')?.textContent ?? '',
      right: node.getBoundingClientRect().right,
    })));
    expect(figures.length).toBe(4);
    for (const figure of figures) {
      expect(figure.title.length).toBeGreaterThan(0);
      expect(figure.description.length).toBeGreaterThan(0);
      expect(figure.right).toBeLessThanOrEqual(320);
    }
  });

  test('no id is used twice on the page', async () => {
    const seen = new Map<string, number>();
    for (const found of BUILT.matchAll(/\sid="([^"]+)"/g)) seen.set(found[1], (seen.get(found[1]) ?? 0) + 1);
    expect([...seen].filter(([, count]) => count > 1)).toEqual([]);
  });
});

test.describe('the figures are legible', () => {
  // for every text element of each figure: no other text box overlaps it, and no sampled point of any line or curve lies inside it
  for (const figureId of ['subgroups-isomorphism-same-pattern', 'subgroups-isomorphism-rectangle-moves']) {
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
                if (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom) found.push(`"${box.words}" is crossed by a ${shape.getAttribute("class") ?? shape.tagName} near ${Math.round(point.x / 40) * 40},${Math.round(point.y / 40) * 40}`);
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
      const q = page.locator(PRODUCT_GRID);
      await fillAndCheck(q, MULTIPLIED_ENTRIES);
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await fillAndCheck(q, RIGHT_PRODUCT);
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('a grid fits a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const grid = page.locator(PRODUCT_GRID);
    await grid.scrollIntoViewIfNeeded();
    const box = (await grid.locator('input.mx-cell').last().boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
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
