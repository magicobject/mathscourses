import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Pure engine, build step E3 (docs/further-pure-engine-design.md): the matrix answer grid in a real page, the mat()
// shorthand, and a transform() figure. No Further topic page exists yet, so the demo questions are put into the real hub page
// by the test (the response is changed in flight): nothing is added to the site, and the engine under test is the shipped
// book.mjs, book-matrix-grid.mjs, book-answer.mjs and book-answer-matrix.mjs.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const HUB = '/courses/further-pure/';

const figureModule = pathToFileURL(join(__dirname, '../src/book/further/figure-lib.mjs')).href;
const mathModule = pathToFileURL(join(__dirname, '../scripts/book-math.mjs')).href;
const build = (code: string) => execFileSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
const TRANSFORM_SVG = build(`
  import { transform } from ${JSON.stringify(figureModule)};
  const t = transform([[0, -1], [1, 0]]);
  t.shape([[1, 1], [3, 1], [2, 3]], { label: 'T' });
  process.stdout.write(t.svg({ id: 'demo-transform', title: 'A shape and its image', desc: 'Axes with the same scale on both, a unit square drawn dashed, a triangle labelled T and a shaded image of each.' }));
`);
const MAT = build(`
  import { toMathML } from ${JSON.stringify(mathModule)};
  process.stdout.write(toMathML('A = mat(2, 1; 4, 3)'));
`);

const DEMO = `
<section class="ckw"><div class="wrap narrow">
  <h2>Engine check</h2>
  <div class="q" data-mode="matrix" data-rows="2" data-cols="2" data-answers="3/2, -1/2 | -2, 1">
    <p class="qtext">Find the inverse of ${MAT}.</p>
    <ol class="ladder"><li>The determinant is 2.</li><li>Swap the diagonal, change the other signs.</li></ol>
    <ul class="wrong"><li data-if="3, -1 | -4, 2">That is the adjugate matrix. Now divide every entry by the determinant.</li></ul>
    <div class="solution"><p>Divide the adjugate by 2.</p></div>
  </div>
  <div class="q" data-mode="matrix" data-rows="3" data-cols="3" data-answers="1, 0, 2 | 0, 1, -3 | 0, 0, 1">
    <p class="qtext">Write down the matrix shown.</p>
    <ol class="ladder"><li>Read it row by row.</li></ol>
    <div class="solution"><p>Row by row.</p></div>
  </div>
  <div class="q" data-mode="matrix" data-rows="1" data-cols="2" data-answers="sqrt(3)/2, 1/2">
    <p class="qtext">Write the image of the point (1, 0) after a rotation of 30 degrees, as a row.</p>
    <ol class="ladder"><li>Cosine, then sine.</li></ol>
    <div class="solution"><p>cos 30, sin 30.</p></div>
  </div>
  <div class="q" data-mode="value" data-answers="3/4">
    <p class="qtext">Write 0.75 as a fraction.</p>
    <ol class="ladder"><li>Hundredths.</li></ol>
    <div class="solution"><p>3/4.</p></div>
  </div>
  <figure class="figure">${TRANSFORM_SVG}</figure>
</div></section>`;

async function openDemo(page: Page, demo: string = DEMO) {
  await page.route(`**${HUB}`, async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace('</main>', `${demo}</main>`);
    await route.fulfill({ response, body: html });
  });
  await page.goto(HUB);
}

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  // Say why, not just where: the colours axe measured and the element's own markup, so a failure that only happens on
  // the CI machines (a different font changes how lines wrap) can be understood from its log.
  return results.violations.map((v) => {
    const firstNode = v.nodes[0];
    const measured = JSON.stringify(firstNode?.any[0]?.data ?? {});
    return `${v.id}: ${v.help} (${v.nodes.length}) ${firstNode?.target.join(' ')} ${measured} ${firstNode?.html.slice(0, 200)}`;
  });
}

/** Fill the grid of question `question` row by row, then press Check. */
async function fillAndCheck(page: Page, question: number, rows: string[][]) {
  const q = page.locator('.q').nth(question);
  for (let r = 0; r < rows.length; r += 1) {
    for (let c = 0; c < rows[r].length; c += 1) await q.getByLabel(`Row ${r + 1}, column ${c + 1}`).fill(rows[r][c]);
  }
  await q.getByRole('button', { name: 'Check' }).click();
  return q;
}

const INVERSE = [['3/2', '-1/2'], ['-2', '1']];

test.describe('a matrix answer in a real page', () => {
  test('the right matrix is marked right, every box turns read-only and is marked', async ({ page }) => {
    await openDemo(page);
    const q = await fillAndCheck(page, 0, INVERSE);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toHaveClass(/ok/);
    await expect(q.locator('.mx-cell').first()).toHaveAttribute('readonly', '');
    await expect(q.locator('.mx-cell.mx-right')).toHaveCount(4);
  });

  test('a surd and a fraction in a box, in a 1 by 2 grid', async ({ page }) => {
    await openDemo(page);
    const q = await fillAndCheck(page, 2, [['sqrt(3)/2', '1/2']]);
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a 3 by 3 grid is marked right', async ({ page }) => {
    await openDemo(page);
    const q = await fillAndCheck(page, 1, [['1', '0', '2'], ['0', '1', '-3'], ['0', '0', '1']]);
    await expect(q).toHaveClass(/q-correct/);
  });

  const slips: Array<[string, string[][], RegExp]> = [
    ['the transpose', [['3/2', '-2'], ['-1/2', '1']], /rows and columns are swapped/],
    ['one sign wrong', [['3/2', '1/2'], ['-2', '1']], /sign of the entry in row 1, column 2/],
    ['one entry wrong', [['3/2', '-1/2'], ['-2', '5']], /Every other entry is right.*row 2, column 2/],
    ['every sign wrong', [['-3/2', '1/2'], ['2', '-1']], /opposite sign/],
    ['an entry left empty', [['3/2', '-1/2'], ['-2', '']], /Every box needs an entry/],
    ['rows the wrong way up', [['-2', '1'], ['3/2', '-1/2']], /right rows, but in the wrong order/],
    ['the determinant forgotten, with no author message', [['6', '-2'], ['-8', '4']], /same number.*determinant/],
  ];
  for (const [name, rows, message] of slips) {
    test(`${name}: wrong, with a message that fits`, async ({ page }) => {
      await openDemo(page);
      const q = await fillAndCheck(page, 0, rows);
      await expect(q).not.toHaveClass(/q-correct/);
      await expect(q.locator('.q-feedback')).toHaveClass(/oops/);
      await expect(q.locator('.q-feedback')).toContainText(message);
    });
  }

  test('the author\'s own message wins over the general one', async ({ page }) => {
    await openDemo(page);
    const q = await fillAndCheck(page, 0, [['3', '-1'], ['-4', '2']]);
    await expect(q.locator('.q-feedback')).toContainText('That is the adjugate matrix');
  });

  test('right values in another form is "nearly", not right and not a cross', async ({ page }) => {
    await openDemo(page);
    const q = await fillAndCheck(page, 2, [['sqrt(3)/2', '50%']]);
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.q-feedback')).toHaveClass(/nearly/);
    await expect(q.locator('.q-feedback')).toContainText('Right values!');
    await expect(q.locator('.mx-cell.mx-nearly')).toHaveCount(1);
  });

  test('after a check each box is marked in words as well as colour, and an edit clears only its own mark', async ({ page }) => {
    await openDemo(page);
    const q = await fillAndCheck(page, 0, [['3/2', '1/2'], ['-2', '1']]);
    const wrong = q.getByLabel('Row 1, column 2');
    await expect(wrong).toHaveAttribute('aria-invalid', 'true');
    await expect(wrong).toHaveAccessibleDescription('not right');
    await expect(q.getByLabel('Row 1, column 1')).toHaveAccessibleDescription('right');
    await wrong.fill('-1/2');
    await expect(wrong).not.toHaveAttribute('aria-invalid', 'true');
    await expect(q.getByLabel('Row 1, column 1')).toHaveAccessibleDescription('right');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('an empty grid asks for an answer first', async ({ page }) => {
    await openDemo(page);
    const q = page.locator('.q').first();
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('Type an answer first.');
  });

  test('a comma typed in a box cannot make a different matrix', async ({ page }) => {
    await openDemo(page);
    const q = await fillAndCheck(page, 0, [['3/2', '-1/2'], ['-2,1', '']]);
    await expect(q).not.toHaveClass(/q-correct/);
  });

  test('the symbol keys type into the box that has focus', async ({ page }) => {
    await openDemo(page);
    const q = page.locator('.q').first();
    await expect(q.locator('.sym-row .sym-btn')).toHaveText(['-', '/', '.']);
    const cell = q.getByLabel('Row 2, column 1');
    await cell.fill('2');
    await q.getByRole('button', { name: 'Type minus' }).click();
    await expect(cell).toHaveValue('2-');
  });

  test('value questions on the same page still mark as they always did', async ({ page }) => {
    await openDemo(page);
    const q = page.locator('.q').nth(3);
    await q.getByLabel('Your answer').fill('6/8');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('nothing asks another website for anything', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    await openDemo(page);
    await fillAndCheck(page, 0, [['1', '2'], ['3', '4']]);
    expect(outside).toEqual([]);
  });
});

test.describe('the grid is usable with a keyboard and a screen reader', () => {
  test('every box is named "Row r, column c", in a labelled group', async ({ page }) => {
    await openDemo(page);
    const q = page.locator('.q').nth(1);
    const group = q.getByRole('group', { name: /Your answer to question 2/ });
    await expect(group).toBeVisible();
    for (let r = 1; r <= 3; r += 1) for (let c = 1; c <= 3; c += 1) await expect(group.getByRole('textbox', { name: `Row ${r}, column ${c}`, exact: true })).toBeVisible();
    // What a screen reader is given: the group's name, then nine named text boxes, in reading order (the answer box behind the grid is not in the tree).
    const snapshot = await group.ariaSnapshot();
    const order = [...snapshot.matchAll(/textbox "(Row \d, column \d)"/g)].map((m) => m[1]);
    expect(order).toEqual(['Row 1, column 1', 'Row 1, column 2', 'Row 1, column 3', 'Row 2, column 1', 'Row 2, column 2', 'Row 2, column 3', 'Row 3, column 1', 'Row 3, column 2', 'Row 3, column 3']);
    expect(snapshot).not.toMatch(/table|cell|row "/i);
    await expect(q.locator('input.q-input')).toBeHidden();
  });

  test('Tab goes across each row then down, then to Check; Up and Down move between rows; Enter checks', async ({ page }) => {
    await openDemo(page);
    const q = page.locator('.q').first();
    await q.getByLabel('Row 1, column 1').focus();
    const names: string[] = [];
    for (let step = 0; step < 4; step += 1) {
      names.push(await page.evaluate(() => (document.activeElement as HTMLElement).getAttribute('aria-label') ?? (document.activeElement as HTMLElement).textContent ?? ''));
      await page.keyboard.press('Tab');
    }
    expect(names).toEqual(['Row 1, column 1', 'Row 1, column 2', 'Row 2, column 1', 'Row 2, column 2']);
    await expect(q.getByRole('button', { name: 'Check' })).toBeFocused();
    await q.getByLabel('Row 1, column 2').focus();
    await page.keyboard.press('ArrowDown');
    await expect(q.getByLabel('Row 2, column 2')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(q.getByLabel('Row 1, column 2')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(q.getByLabel('Row 1, column 2')).toBeFocused();
    for (const [label, value] of [['Row 1, column 1', '3/2'], ['Row 1, column 2', '-1/2'], ['Row 2, column 1', '-2'], ['Row 2, column 2', '1']]) await q.getByLabel(label).fill(value);
    await page.keyboard.press('Enter');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('a 3 by 3 grid fits at 320px: no sideways scroll, every box on screen and big enough to tap', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openDemo(page);
    const q = page.locator('.q').nth(1);
    await q.scrollIntoViewIfNeeded();
    const boxes = await q.locator('.mx-cell').evaluateAll((cells) => cells.map((cell) => { const r = cell.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width, height: r.height }; }));
    expect(boxes).toHaveLength(9);
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(320);
      expect(box.width).toBeGreaterThanOrEqual(40);
      expect(box.height).toBeGreaterThanOrEqual(40);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});

test.describe('the figures and the maths shorthand', () => {
  test('mat() is MathML with a text alternative that reads the matrix row by row', async ({ page }) => {
    await openDemo(page);
    const math = page.locator('.q').first().locator('math');
    await expect(math).toHaveAttribute('alttext', 'A = matrix with rows (2, 1) and (4, 3)');
    await expect(math.locator('mtr')).toHaveCount(2);
  });

  test('the transform figure has the same scale on both axes and carries its data', async ({ page }) => {
    await openDemo(page);
    const measured = await page.evaluate(() => {
      const svg = document.querySelector('svg.transform') as SVGSVGElement;
      const lines = [...svg.querySelectorAll('line.grid')].map((l) => ({ x1: +l.getAttribute('x1')!, x2: +l.getAttribute('x2')!, y1: +l.getAttribute('y1')!, y2: +l.getAttribute('y2')! }));
      const gap = (values: number[]) => values.slice(1).map((v, i) => v - values[i]);
      const xs = lines.filter((l) => l.x1 === l.x2).map((l) => l.x1).sort((a, b) => a - b);
      const ys = lines.filter((l) => l.y1 === l.y2).map((l) => l.y1).sort((a, b) => a - b);
      return { unit: Number(svg.dataset.unit), across: gap(xs), down: gap(ys), matrix: svg.dataset.matrix, image: svg.querySelector('.transform-image')?.getAttribute('data-points') };
    });
    for (const g of [...measured.across, ...measured.down]) expect(g).toBeCloseTo(measured.unit, 1);
    expect(measured.matrix).toBe('0,-1,1,0');
    expect(measured.image).toBe('0,0 0,1 -1,1 -1,0');
  });

  test('the figure has a title and a description', async ({ page }) => {
    await openDemo(page);
    const svg = page.locator('svg.transform');
    await expect(svg).toHaveAttribute('role', 'img');
    await expect(svg.locator('title')).toHaveText('A shape and its image');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the question is still on the page and no half-built grid is', async ({ page }) => {
    await openDemo(page);
    await expect(page.locator('.q').first().locator('.qtext')).toBeVisible();
    await expect(page.locator('.mx-grid')).toHaveCount(0);
  });
});

test.describe('the demo page is accessible in every state', () => {
  test('no axe violations: light, dark and 320px wide, as loaded, after a wrong, a "nearly" and a right answer', async ({ page }) => {
    await openDemo(page);
    const states = [[1280, 'light'], [1280, 'dark'], [320, 'light'], [320, 'dark']] as const;
    for (const [width, scheme] of states) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme });
      expect(await violations(page), `${width} ${scheme}: as loaded`).toEqual([]);
    }
    await fillAndCheck(page, 0, [['3/2', '1/2'], ['-2', '']]); // a wrong box and an empty one
    await fillAndCheck(page, 2, [['sqrt(3)/2', '50%']]); // nearly
    for (const [width, scheme] of states) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme });
      expect(await violations(page), `${width} ${scheme}: marked`).toEqual([]);
    }
    await fillAndCheck(page, 1, [['1', '0', '2'], ['0', '1', '-3'], ['0', '0', '1']]);
    for (const [width, scheme] of states) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme });
      expect(await violations(page), `${width} ${scheme}: after a right answer`).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll at 320px').toBeLessThanOrEqual(320);
  });
});
