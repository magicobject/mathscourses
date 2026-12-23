import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';
import { servedPath } from '../scripts/served-path.mjs';

// The puzzles under /games/ (docs/starters.md, "Puzzles"): magic square, number pyramid, cross-number, missing digits, code cracker, sudoku, reading scales and the logic puzzle. Each runs in the
// browser, can be checked, hinted and revealed, and asks no other host for anything.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PUZZLES = [
  { id: 'magic-square', heading: 'Magic square puzzle', entry: '.pz-square input' },
  { id: 'number-pyramid', heading: 'Number pyramid puzzle', entry: '.pz-pyramid input' },
  { id: 'cross-number', heading: 'Cross-number puzzle', entry: '.pz-cross input' },
  { id: 'missing-digits', heading: 'Missing digits puzzle', entry: '.pz-sums input' },
  { id: 'code-cracker', heading: 'Code cracker puzzle', entry: '.pz-cc-answer input' },
  { id: 'sudoku', heading: 'Sudoku puzzle', entry: '.pz-sudoku input' },
  { id: 'reading-scales', heading: 'Reading scales puzzle', entry: '.pz-scales input' },
] as const;

async function axeViolations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`);
}

for (const puzzle of PUZZLES) {
  const url = `/games/${puzzle.id}.html`;

  test(`${puzzle.id}: shows a puzzle, checks it, gives a hint and shows the answer`, async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(puzzle.heading);
    const entries = page.locator(puzzle.entry);
    expect(await entries.count()).toBeGreaterThan(2);
    await expect(page.locator('.pz-code')).toContainText('Puzzle code: ');

    // A wrong entry is marked with more than colour (aria-invalid and a dashed border), and a right grid says well done.
    await entries.first().fill('7');
    await page.locator('.pz-check').click();
    await expect(page.locator('.pz-status')).not.toHaveText('');
    await page.locator('.pz-hint').click();
    await expect(page.locator('.pz-status')).toContainText('Here is one for you');
    await page.locator('.pz-reveal').click();
    await expect(page.locator('.pz-status')).toContainText('Here is the answer');
    await page.locator('.pz-check').click();
    await expect(page.locator('.pz-status')).toContainText('Well done');
    await expect(page.locator('.pz-wrong')).toHaveCount(0);
  });

  test(`${puzzle.id}: a wrong answer is marked, and the puzzle code in the address makes the same puzzle`, async ({ page }) => {
    await page.goto(`${url}#medium-4242`);
    await expect(page.locator('select[name="level"]')).toHaveValue('medium');
    await expect(page.locator('.pz-code')).toContainText('medium-4242');
    const first = await page.locator('.pz-sheet').innerHTML();
    await page.reload();
    expect(await page.locator('.pz-sheet').innerHTML()).toBe(first);

    const entries = page.locator(puzzle.entry);
    await page.locator('.pz-reveal').click();
    const right = await entries.first().inputValue();
    await entries.first().fill(String((Number(right) + 1) % 10));
    await page.locator('.pz-check').click();
    await expect(entries.first()).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('.pz-wrong')).toHaveCount(1);
    await expect(page.locator('.pz-status')).toContainText('not right yet');
  });

  test(`${puzzle.id}: New puzzle and the level menu make a different puzzle`, async ({ page }) => {
    await page.goto(`${url}#easy-1`);
    const before = await page.locator('.pz-sheet').innerHTML();
    await page.locator('select[name="level"]').selectOption('hard');
    await expect(page.locator('.pz-code')).toContainText('hard-');
    expect(await page.locator('.pz-sheet').innerHTML()).not.toBe(before);
    const code = await page.locator('.pz-code').innerText();
    await page.locator('.pz-new').click();
    await expect(page.locator('.pz-code')).not.toHaveText(code);
  });

  test(`${puzzle.id}: makes no request to another site, and is accessible at three levels and at 320px`, async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1') && !request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    for (const level of ['easy', 'medium', 'hard']) {
      await page.goto(`${url}#${level}-77`);
      expect(await axeViolations(page), level).toEqual([]);
    }
    await page.locator('.pz-check').click();
    await page.locator('.pz-sheet input').first().fill('5');
    await page.locator('.pz-check').click();
    expect(await axeViolations(page), 'after checking').toEqual([]);
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`${url}#hard-77`);
    expect(await axeViolations(page), '320px').toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(outside).toEqual([]);
  });
}

test('cross-number: typing a digit moves along, and the clues are listed across and down', async ({ page }) => {
  await page.goto('/games/cross-number.html#easy-5');
  await expect(page.getByRole('heading', { name: 'Across' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Down' })).toBeVisible();
  expect(await page.locator('.pz-clues li').count()).toBeGreaterThan(5);
  const first = page.locator('.pz-cross input').first();
  await first.focus();
  await page.keyboard.type('1');
  await expect(first).toHaveValue('1');
  expect(await page.evaluate(() => document.activeElement === document.querySelector('.pz-cross input'))).toBe(false);
});

test('number pyramid: the total at the top changes with the level, and magic square easy states the total', async ({ page }) => {
  await page.goto('/games/number-pyramid.html#hard-3');
  expect(await page.locator('.pz-pyramid-row').count()).toBe(5);
  await page.goto('/games/number-pyramid.html#easy-3');
  expect(await page.locator('.pz-pyramid-row').count()).toBe(3);
  await page.goto('/games/magic-square.html#easy-3');
  await expect(page.locator('.pz-note')).toContainText(/adds up to \d+\./);
  await page.goto('/games/magic-square.html#hard-3');
  await expect(page.locator('.pz-note')).toContainText('the same total');
});

test('the puzzles are linked from the Games page and listed in the sitemap, and the answer is not in the page before it is asked for', async ({ page, request }) => {
  await page.goto('/games/');
  for (const name of PUZZLES.map((puzzle) => puzzle.heading)) await page.getByRole('link', { name }).click().then(() => page.goBack());
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const puzzle of PUZZLES) expect(sitemap).toContain(`/games/${puzzle.id}</loc>`);
  await page.goto('/games/magic-square.html#medium-9');
  const inputs = await page.locator('.pz-square input').evaluateAll((list) => list.map((input) => (input as HTMLInputElement).value));
  expect(inputs.every((value) => value === '')).toBe(true);
});

test('the Games page and each puzzle are accessible', async ({ page }) => {
  await page.goto('/games/');
  expect(await axeViolations(page)).toEqual([]);
});

for (const id of ['missing-digits', 'code-cracker', 'sudoku'] as const) {
  test(`${id}: a digit typed moves on by one box only (even after New puzzle), and finishing right celebrates`, async ({ page }) => {
    await page.goto(`/games/${id}.html#easy-12`);
    await page.locator('.pz-new').click();
    await page.locator('.pz-new').click();
    const boxes = page.locator('.pz-sheet input[data-at]');
    await boxes.first().focus();
    await page.keyboard.type('1');
    await expect(boxes.nth(1)).toBeFocused();
    await page.keyboard.type('x');
    await expect(boxes.nth(1)).toHaveValue('');
    // Fill every box with the right answer by asking for hints, then check: the banner appears.
    const count = await boxes.count();
    for (let i = 0; i < count; i += 1) await page.locator('.pz-hint').click();
    await page.locator('.pz-check').click();
    await expect(page.locator('.pz-status')).toContainText('Well done');
    await expect(page.locator('[data-celebrate]')).toBeVisible();
  });
}

test('logic puzzle: choose from lists, a wrong choice is marked, hints and the answer work, and the puzzle code in the address makes the same puzzle', async ({ page }) => {
  await page.goto('/games/logic-puzzle.html#medium-31');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Logic puzzle');
  await expect(page.locator('.pz-code')).toContainText('medium-31');
  expect(await page.locator('.pz-logic-clues li').count()).toBeGreaterThan(3);
  expect(await page.locator('.pz-logic select').count()).toBe(8);
  const first = await page.locator('.pz-sheet').innerHTML();
  await page.reload();
  expect(await page.locator('.pz-sheet').innerHTML()).toBe(first);
  await page.locator('.pz-hint').click();
  await expect(page.locator('.pz-status')).toContainText('Here is one for you');
  await page.locator('.pz-reveal').click();
  await expect(page.locator('.pz-status')).toContainText('Here is the answer');
  await page.locator('.pz-check').click();
  await expect(page.locator('.pz-status')).toContainText('Well done');
  await expect(page.locator('[data-celebrate]')).toHaveCount(0); // a shown answer is not celebrated
  const select = page.locator('.pz-logic select').first();
  const right = await select.inputValue();
  await select.selectOption(String((Number(right) + 1) % 4));
  await page.locator('.pz-check').click();
  await expect(select).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('.pz-wrong')).toHaveCount(1);
});

test('logic puzzle: finishing it right with the hints celebrates', async ({ page }) => {
  await page.goto('/games/logic-puzzle.html#easy-5');
  const count = await page.locator('.pz-logic select').count();
  for (let i = 0; i < count; i += 1) await page.locator('.pz-hint').click();
  await page.locator('.pz-check').click();
  await expect(page.locator('[data-celebrate]')).toBeVisible();
});

test('logic puzzle: makes no request to another site and is accessible at three levels and at 320px', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1') && !request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
  for (const level of ['easy', 'medium', 'hard']) {
    await page.goto(`/games/logic-puzzle.html#${level}-77`);
    expect(await axeViolations(page), level).toEqual([]);
  }
  await page.locator('.pz-logic select').first().selectOption('1');
  await page.locator('.pz-check').click();
  expect(await axeViolations(page), 'after checking').toEqual([]);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/games/logic-puzzle.html#hard-77');
  expect(await axeViolations(page), '320px').toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(outside).toEqual([]);
});

test('reading scales: the number line is drawn with its ends labelled and the page does not say where the arrow points', async ({ page }) => {
  await page.goto('/games/reading-scales.html#easy-9');
  await expect(page.locator('.pz-scale-svg')).toHaveCount(5);
  const label = await page.locator('.pz-scale-svg').first().getAttribute('aria-label');
  expect(label).toMatch(/^A number line from .+ to .+ with \d+ equal divisions, and an arrow pointing at one of the marks\.$/);
  await page.locator('.pz-scales input').first().fill('−0.5'); // a typed minus sign is accepted
  await page.locator('.pz-check').click();
  await expect(page.locator('.pz-status')).not.toHaveText('');
});

test('the logic puzzle and reading scales are in the sitemap and linked from the Games page', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  await page.goto('/games/');
  for (const [id, name] of [['logic-puzzle', 'Logic puzzle'], ['reading-scales', 'Reading scales puzzle']]) {
    expect(sitemap).toContain(`/games/${id}</loc>`);
    await page.getByRole('link', { name }).click();
    await page.goBack();
  }
});
