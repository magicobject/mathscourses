import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { openFresh } from './support/reload-fresh';

// The Further Pure "Groups" page in a real browser: the Cayley-table grids mark answers as the page promises, the author's own
// messages show for the common slips, the page is accessible in the states a student really sees (hints, wrong-answer messages,
// the recap, the "check my answer" lines), light and dark and at 320px, and nothing is asked of another website. The answers
// themselves are recomputed in test-unit/further-groups.test.mjs.
const PAGE_PATH = '/courses/further-pure/groups.html';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BUILT = readFileSync(join(__dirname, '..', 'public', 'courses', 'further-pure', 'groups.html'), 'utf8');

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

/** Type a table into the grid of question `q`, row by row, then press Check. */
async function fillAndCheck(q: Locator, rows: string[][]) {
  for (let r = 0; r < rows.length; r += 1) {
    for (let c = 0; c < rows[r].length; c += 1) await q.getByLabel(`Row ${r + 1}, column ${c + 1}`, { exact: true }).fill(rows[r][c]);
  }
  await q.getByRole('button', { name: 'Check' }).click();
}

// The table for multiplication modulo 10 on 1, 3, 7, 9
const TABLE_MOD_10 = '.q[data-answers="1, 3, 7, 9 | 3, 9, 1, 7 | 7, 1, 9, 3 | 9, 7, 3, 1"]';
const RIGHT_TABLE = [['1', '3', '7', '9'], ['3', '9', '1', '7'], ['7', '1', '9', '3'], ['9', '7', '3', '1']];
const UNREDUCED_TABLE = [['1', '3', '7', '9'], ['3', '9', '21', '27'], ['7', '21', '49', '63'], ['9', '27', '63', '81']];

test.describe('the Groups page marks answers as it promises', () => {
  test.beforeEach(async ({ page }) => { await page.goto(PAGE_PATH); });

  test('the right table is marked right, and every box is marked', async ({ page }) => {
    const q = page.locator(TABLE_MOD_10);
    await fillAndCheck(q, RIGHT_TABLE);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(16);
  });

  test('a table of products that were never reduced gets its own message', async ({ page }) => {
    const q = page.locator(TABLE_MOD_10);
    await fillAndCheck(q, UNREDUCED_TABLE);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toContainText('did not take remainders');
  });

  test('a table with one wrong entry marks that box and no other', async ({ page }) => {
    const q = page.locator(TABLE_MOD_10);
    const rows = RIGHT_TABLE.map((row) => [...row]);
    rows[2][2] = '3';
    await fillAndCheck(q, rows);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(15);
  });

  test('a question about the elements of order 3 is typed in either order', async ({ page }) => {
    const q = page.locator('.q[data-answers="3 or 6"]');
    await q.getByLabel('Your answer').fill('6, 3');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a multiple-choice question about a group shows a reason for a wrong option, then marks the right one', async ({ page }) => {
    const q = page.locator('.q[data-type="mc"]', { hasText: 'Which of these is a group under multiplication modulo 9?' });
    await q.getByRole('button', { name: /0, 1, 2, 4/ }).click();
    await expect(q.locator('.q-feedback')).toContainText('0 has no inverse');
    for (const letter of ['A', 'B', 'C']) {
      await q.locator(`button[data-letter="${letter}"]`).click();
      if (await q.evaluate((node) => node.classList.contains('q-correct'))) break;
    }
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a typed number marks right, and a slip gets a message that states the value', async ({ page }) => {
    const q = page.locator('.q[data-answers="9"]', { hasText: 'row 6, column 7' });
    await q.getByLabel('Your answer').fill('42');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('before taking the remainder');
    await q.getByLabel('Your answer').fill('9');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a "Now you finish it" blank marks a right and a wrong entry, and "Check my answer" opens', async ({ page }) => {
    const faded = page.locator('.worked.faded').first();
    const blanks = faded.locator('input.blank-input');
    await blanks.nth(0).fill('0');
    await blanks.nth(1).fill('6');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(0)).toHaveClass(/blank-right/);
    await expect(blanks.nth(1)).toHaveClass(/blank-wrong/);
    await blanks.nth(1).fill('-6');
    await faded.getByRole('button', { name: 'Check' }).click();
    await expect(blanks.nth(1)).toHaveClass(/blank-right/);
    await expect(faded.locator('details.check-line')).toHaveAttribute('open', '');
  });
});

test.describe('the tables are drawn and the grids fit the answers', () => {
  test('the Cayley table of the symmetries of a triangle is a real table with headings', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const table = page.locator('table.key-table', { has: page.locator('caption', { hasText: 'The symmetries of an equilateral triangle' }) });
    await expect(table.locator('thead th[scope="col"]')).toHaveCount(7);
    await expect(table.locator('tbody th[scope="row"]')).toHaveCount(6);
    await expect(table.locator('tbody td')).toHaveCount(36);
  });

  test('every grid has one named box for each entry of its answer', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const shapes = await page.locator('.q[data-mode="matrix"]').evaluateAll((nodes) => nodes.map((node) => ({
      rows: Number((node as HTMLElement).dataset.rows),
      cols: Number((node as HTMLElement).dataset.cols),
      boxes: node.querySelectorAll('input.mx-cell').length,
    })));
    expect(shapes.length).toBeGreaterThanOrEqual(6);
    for (const shape of shapes) expect(shape.boxes, JSON.stringify(shape)).toBe(shape.rows * shape.cols);
  });

  test('the "How to type a table" list comes before the first grid, and Tab goes along a row', async ({ page }) => {
    await page.goto(PAGE_PATH);
    const box = page.locator('#how-to-type-table');
    await expect(box.locator('p').first()).toBeVisible();
    const boxTop = (await box.boundingBox())!.y;
    const gridTop = (await page.locator('.q[data-mode="matrix"]').first().boundingBox())!.y;
    expect(boxTop).toBeLessThan(gridTop);
    const q = page.locator(TABLE_MOD_10);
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

test.describe('the figures are legible', () => {
  // for every text element of each figure: no other text box overlaps it, and no sampled point of any line or curve lies inside it
  for (const figureId of ['groups-ring-3', 'groups-ring-6', 'groups-six-symmetries']) {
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
      const q = page.locator(TABLE_MOD_10);
      await fillAndCheck(q, UNREDUCED_TABLE);
      await q.getByRole('button', { name: /clue/i }).first().click();
      expect(await violations(page), `${scheme}: wrong answer and a hint`).toEqual([]);
      await fillAndCheck(q, RIGHT_TABLE);
      await expect(q).toHaveClass(/q-correct/);
      expect(await violations(page), `${scheme}: right answer`).toEqual([]);
    }
  });

  test('a 4 by 4 grid and the triangle table fit a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(PAGE_PATH);
    const grid = page.locator(TABLE_MOD_10);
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
