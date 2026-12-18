import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

// The starters' games (docs/starters.md): the Games page, the Target Number game with its clock and music, and the
// printable word search that can also be played on screen. Both games run in the browser and ask no other host for anything.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const TARGET_NUMBER = '/games/target-number.html';
const WORD_SEARCH = '/games/word-search.html';

async function axeViolations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`);
}

/** A stand-in for the browser's sound, so a test can see the music start, stop and mute without any speaker. */
async function fakeAudio(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const record = { oscillators: 0, closed: 0, masters: [] as { gain: { value: number } }[] };
    (window as unknown as { __audio: typeof record }).__audio = record;
    class FakeAudioContext {
      currentTime = 0;
      destination = {};
      private madeGain = false;
      createGain() {
        const node = { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
        if (!this.madeGain) { this.madeGain = true; record.masters.push(node); }
        return node;
      }
      createOscillator() { record.oscillators += 1; return { type: '', frequency: { value: 0 }, connect() {}, start() {}, stop() {} }; }
      close() { record.closed += 1; return Promise.resolve(); }
    }
    (window as unknown as { AudioContext: unknown }).AudioContext = FakeAudioContext;
  });
}

type AudioRecord = { oscillators: number; closed: number; masters: { gain: { value: number } }[] };
const audioRecord = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __audio: AudioRecord }).__audio);

test('the Teachers page links to the games, the Games page links to each game and back, and the starters page no longer has Games', async ({ page }) => {
  await page.goto('/starters/');
  await expect(page.getByRole('heading', { name: 'Games' })).toHaveCount(0);
  await page.goto('/teachers.html');
  await page.getByRole('link', { name: /See the games and puzzles/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maths games and puzzles');
  await expect(page.locator('.st-card')).toHaveCount(10);
  await expect(page.getByRole('link', { name: 'Teachers', exact: true }).last()).toHaveAttribute('href', '../teachers.html');
  await page.getByRole('link', { name: 'Target Number game' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Target Number game');
  await page.getByRole('link', { name: 'All games' }).click();
  await page.getByRole('link', { name: 'Maths word search' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maths word search');
  await page.locator('.st-controls').getByRole('link', { name: 'Teachers' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Free maths courses to teach from.');
});

test.describe('Target Number', () => {
  test('Start deals six numbers and a target, runs a sixty-second clock with music, and scores the working', async ({ page }) => {
    await fakeAudio(page);
    await page.clock.install();
    await page.goto(TARGET_NUMBER);
    await expect(page.locator('.cd-board')).toBeHidden();
    await page.getByLabel('4 large, 2 small').check();
    await page.getByRole('button', { name: 'Start' }).click();

    const tiles = page.locator('.cd-tile');
    await expect(tiles).toHaveCount(6);
    const numbers = (await tiles.allTextContents()).map(Number);
    expect(numbers.filter((n) => [25, 50, 75, 100].includes(n))).toHaveLength(4);
    const target = Number(await page.locator('.cd-target').textContent());
    expect(target).toBeGreaterThanOrEqual(101);
    expect(target).toBeLessThanOrEqual(999);
    await expect(page.locator('.cd-seconds')).toHaveText('60');
    await expect(page.getByRole('button', { name: 'Restart' })).toBeVisible();
    // The music: a tune of hundreds of notes starts with the clock.
    expect((await audioRecord(page)).oscillators).toBeGreaterThan(200);

    // Typing and the keys build the working; a number that is not on the board is refused with a reason.
    await page.getByLabel('Your working').fill('999 + 1');
    await page.getByRole('button', { name: 'Check my working' }).click();
    await expect(page.locator('.cd-check-result')).toContainText('999 is not one of your six numbers');
    await page.getByRole('button', { name: 'Clear' }).click();
    await page.locator('.cd-tile').first().click();
    await page.getByRole('button', { name: 'plus' }).click();
    await page.locator('.cd-tile').nth(1).click();
    await page.getByRole('button', { name: 'Check my working' }).click();
    await expect(page.locator('.cd-check-result')).toContainText(`${numbers[0] + numbers[1]}`);

    await page.clock.runFor(51_000);
    await expect(page.locator('.cd-seconds')).toHaveText('9');
    await expect(page.locator('.cd-announce')).toHaveText('10 seconds left.');
    await page.clock.runFor(10_000);
    await expect(page.locator('.cd-seconds')).toHaveText('0');
    await expect(page.locator('.cd-final')).toContainText('Time is up!');
    await expect(page.locator('.cd-final')).toContainText('That scores');
    await expect(page.getByLabel('Your working')).toHaveJSProperty('readOnly', true);
    expect((await audioRecord(page)).closed).toBe(1);

    await page.getByRole('button', { name: 'Show a best answer' }).click();
    await expect(page.locator('.cd-best')).toContainText('=');

    // Start again deals a fresh game and starts the music again.
    await page.getByRole('button', { name: 'Start again' }).click();
    await expect(page.getByLabel('Your working')).toHaveJSProperty('readOnly', false);
    await expect(page.locator('.cd-final')).toHaveText('');
    await expect(page.locator('.cd-seconds')).toHaveText('60');
    expect((await audioRecord(page)).masters).toHaveLength(2);
  });

  test('pressing Restart in the middle of a game stops the old music and starts new music', async ({ page }) => {
    await fakeAudio(page);
    await page.clock.install();
    await page.goto(TARGET_NUMBER);
    await page.getByRole('button', { name: 'Start' }).click();
    await page.clock.runFor(5_000);
    await page.getByRole('button', { name: 'Restart' }).click();
    const record = await audioRecord(page);
    expect(record.closed).toBe(1);
    expect(record.masters).toHaveLength(2);
    await expect(page.locator('.cd-seconds')).toHaveText('60');
  });

  test('the Sound button mutes and unmutes the music', async ({ page }) => {
    await fakeAudio(page);
    await page.goto(TARGET_NUMBER);
    await page.getByRole('button', { name: 'Start' }).click();
    expect((await audioRecord(page)).masters[0].gain.value).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Sound on' }).click();
    await expect(page.getByRole('button', { name: 'Sound off' })).toHaveAttribute('aria-pressed', 'true');
    expect((await audioRecord(page)).masters[0].gain.value).toBe(0);
    await page.getByRole('button', { name: 'Sound off' }).click();
    expect((await audioRecord(page)).masters[0].gain.value).toBeGreaterThan(0);
  });

  test('is accessible at 320px wide, asks no other host for anything, and has no console errors', async ({ page }) => {
    const errors: string[] = [];
    const outside: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    await fakeAudio(page);
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(TARGET_NUMBER);
    expect(await axeViolations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Start' }).click();
    expect(await axeViolations(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
    expect(outside).toEqual([]);
  });
});

test.describe('Word search', () => {
  test('makes a different random puzzle each time: twelve glossary words in a 14 by 14 grid, with its code in the address', async ({ page }) => {
    await page.goto(WORD_SEARCH);
    await expect(page.locator('.ws-grid td')).toHaveCount(196);
    await expect(page.locator('.ws-words li')).toHaveCount(12);
    const first = await page.locator('.ws-words li').allTextContents();
    const firstCode = page.url().split('#')[1];
    expect(firstCode).toMatch(/^mixed-harder-\d+$/);
    await page.getByRole('button', { name: 'Make a new puzzle' }).click();
    const second = await page.locator('.ws-words li').allTextContents();
    expect(page.url().split('#')[1]).not.toBe(firstCode);
    expect(second).not.toEqual(first);
    // The same code makes the same puzzle again.
    const grid = await page.locator('.ws-grid').innerText();
    await page.reload();
    expect(await page.locator('.ws-grid').innerText()).toBe(grid);
  });

  test('choosing a topic changes the words, and a harder level is offered', async ({ page }) => {
    await page.goto(WORD_SEARCH);
    await page.getByLabel('Topic').selectOption('data');
    const words = (await page.locator('.ws-word').allTextContents()).map((text) => text.trim());
    expect(words).toHaveLength(12);
    expect(page.url()).toContain('#data-harder-');
    await page.getByLabel('Level').selectOption('easier');
    expect(page.url()).toContain('#data-easier-');
  });

  test('dragging across a word finds it, ticks it off and shows what it means, with a link to the glossary', async ({ page }) => {
    await page.goto(`${WORD_SEARCH}#shape-easier-123`);
    const target = await page.evaluate(async () => {
      const logic = await import('/js/word-search-logic.mjs');
      const bank = [...document.querySelectorAll('.ws-bank li')].map((li) => ({ word: li.getAttribute('data-word')!, topic: li.getAttribute('data-topic')! }));
      const pool = bank.filter((entry) => entry.topic === 'shape').map((entry) => entry.word);
      const puzzle = logic.makePuzzle(pool, 'shape', 'easier', 123);
      const placement = puzzle.placements[0];
      return { ...placement, last: { row: placement.row + placement.rowStep * (placement.word.length - 1), column: placement.column + placement.columnStep * (placement.word.length - 1) } };
    });
    const cell = (row: number, column: number) => page.locator(`td[data-at="${row},${column}"]`);
    await expect(page.locator('.ws-status')).toHaveText('Found 0 of 12 words.');
    // Drag from the first letter to the last, as a pupil would.
    // The site scrolls smoothly; switch that off so the cells stay where they were measured.
    await page.locator('.ws-grid').evaluate((grid) => { document.documentElement.style.scrollBehavior = 'auto'; grid.scrollIntoView({ block: 'center' }); });
    const startBox = (await cell(target.row, target.column).boundingBox())!;
    const endBox = (await cell(target.last.row, target.last.column).boundingBox())!;
    await page.mouse.move(startBox.x + startBox.width / 2, startBox.y + startBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(endBox.x + endBox.width / 2, endBox.y + endBox.height / 2, { steps: 4 });
    await page.mouse.up();
    await expect(page.locator('.ws-status')).toHaveText('Found 1 of 12 words.');
    await expect(cell(target.row, target.column)).toHaveClass(/ws-found-cell/);
    await expect(page.locator(`.ws-words li[data-word="${target.word}"]`)).toHaveClass(/ws-found/);
    await expect(page.locator('.ws-found-note').filter({ hasText: 'found' })).toHaveCount(1);
    const meaning = page.locator('.ws-meaning');
    await expect(meaning).toBeVisible();
    await expect(meaning.locator('strong')).toHaveText(new RegExp(`^${target.word}$`, 'i'));
    await expect(meaning.getByRole('link')).toHaveAttribute('href', /courses\/gcse\/glossary\.html#[a-z-]+$/);
    // A line that is not in line, or not a word, says so.
    const wrongBox = (await cell(6, 0).boundingBox())!;
    await page.mouse.move(wrongBox.x + wrongBox.width / 2, wrongBox.y + wrongBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(wrongBox.x + wrongBox.width * 1.5, wrongBox.y + wrongBox.height / 2);
    await page.mouse.up();
    await expect(page.locator('.ws-status')).toContainText('not one of the words');
  });

  test('the keyboard can play it too, and a word in the list shows its meaning', async ({ page }) => {
    await page.goto(`${WORD_SEARCH}#shape-easier-123`);
    const target = await page.evaluate(async () => {
      const logic = await import('/js/word-search-logic.mjs');
      const bank = [...document.querySelectorAll('.ws-bank li')].map((li) => ({ word: li.getAttribute('data-word')!, topic: li.getAttribute('data-topic')! }));
      const pool = bank.filter((entry) => entry.topic === 'shape').map((entry) => entry.word);
      const placement = logic.makePuzzle(pool, 'shape', 'easier', 123).placements[0];
      return placement;
    });
    await page.locator('td[data-at="0,0"]').focus();
    // Walk to the first letter, choose it, walk along the word, choose the last letter.
    for (let i = 0; i < target.row; i += 1) await page.keyboard.press('ArrowDown');
    for (let i = 0; i < target.column; i += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(page.locator('.ws-status')).toContainText('First letter chosen');
    for (let i = 0; i < target.word.length - 1; i += 1) {
      if (target.rowStep) await page.keyboard.press('ArrowDown');
      if (target.columnStep) await page.keyboard.press('ArrowRight');
    }
    await page.keyboard.press('Enter');
    await expect(page.locator('.ws-status')).toHaveText('Found 1 of 12 words.');
    const other = page.locator('.ws-word').filter({ hasNotText: target.word }).first();
    await other.click();
    await expect(page.locator('.ws-meaning')).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('Show the answers marks every hidden word, and Print is offered', async ({ page }) => {
    await page.goto(`${WORD_SEARCH}#algebra-harder-77`);
    await expect(page.locator('td.ws-answer')).toHaveCount(0);
    await page.getByLabel('Show the answers').check();
    expect(await page.locator('td.ws-answer').count()).toBeGreaterThanOrEqual(36);
    await page.getByLabel('Show the answers').uncheck();
    await expect(page.locator('td.ws-answer')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Print this puzzle' })).toBeVisible();
  });

  test('printing shows only the puzzle sheet', async ({ page }) => {
    await page.goto(`${WORD_SEARCH}#mixed-easier-5`);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.ws-grid')).toBeVisible();
    await expect(page.locator('.ws-words')).toBeVisible();
    await expect(page.locator('.ws-options')).toBeHidden();
    await expect(page.locator('.st-controls')).toBeHidden();
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.locator('.ws-meaning')).toBeHidden();
  });

  test('is accessible, fits 320px, asks no other host for anything and has no console errors', async ({ page }) => {
    const errors: string[] = [];
    const outside: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`${WORD_SEARCH}#shape-harder-9`);
    expect(await axeViolations(page)).toEqual([]);
    await page.getByLabel('Show the answers').check();
    await page.locator('.ws-word').first().click();
    expect(await axeViolations(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
    expect(outside).toEqual([]);
  });
});

test('the Games page is accessible', async ({ page }) => {
  await page.goto('/games/');
  expect(await axeViolations(page)).toEqual([]);
});
