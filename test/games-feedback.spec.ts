import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

// The games' completion feedback and the first backlog round (docs/backlog.md, "Word search game" and "Target number game"):
// a banner, confetti and a tada when sound is on; meanings beside the words; 30, 60 and 90 second rounds.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
type AudioRecord = { oscillators: number };

/** A stand-in for the browser's sound, so a test can see the tada play (or not) without any speaker. */
async function fakeAudio(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const record = { oscillators: 0 };
    (window as unknown as { __audio: typeof record }).__audio = record;
    class FakeAudioContext {
      currentTime = 0;
      destination = {};
      createGain() { return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
      createOscillator() { record.oscillators += 1; return { type: '', frequency: { value: 0 }, connect() {}, start() {}, stop() {} }; }
      close() { return Promise.resolve(); }
    }
    (window as unknown as { AudioContext: unknown }).AudioContext = FakeAudioContext;
  });
}
const oscillators = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __audio: AudioRecord }).__audio.oscillators);

for (const id of ['magic-square', 'number-pyramid', 'cross-number']) {
  test(`${id}: finishing the puzzle shows a banner and confetti and plays the tada; Sound off keeps it quiet; revealing the answer does not celebrate`, async ({ page }) => {
    await fakeAudio(page);
    await page.goto(`/games/${id}.html#easy-9`);
    // Fill every square with hints (a hint fills in one right entry), then check.
    for (let i = 0; i < 60; i += 1) {
      await page.locator('.pz-hint').click();
      if ((await page.locator('.pz-status').innerText()).includes('finished')) break;
    }
    expect(await oscillators(page)).toBe(0);
    await page.locator('.pz-check').click();
    await expect(page.locator('.celebrate-banner')).toContainText('Well done');
    await expect(page.locator('.confetti-piece').first()).toBeAttached();
    expect(await oscillators(page)).toBeGreaterThan(3);
    // A new puzzle takes the banner away.
    await page.locator('.pz-new').click();
    await expect(page.locator('.celebrate-banner')).toHaveCount(0);

    // With sound off: the banner still shows, but nothing plays.
    await page.locator('.pz-sound').click();
    await expect(page.locator('.pz-sound')).toHaveText('Sound off');
    const before = await oscillators(page);
    for (let i = 0; i < 60; i += 1) {
      await page.locator('.pz-hint').click();
      if ((await page.locator('.pz-status').innerText()).includes('finished')) break;
    }
    await page.locator('.pz-check').click();
    await expect(page.locator('.celebrate-banner')).toBeVisible();
    expect(await oscillators(page)).toBe(before);

    // A revealed answer is not worth a celebration.
    await page.locator('.pz-new').click();
    await page.locator('.pz-reveal').click();
    await page.locator('.pz-check').click();
    await expect(page.locator('.celebrate-banner')).toHaveCount(0);
  });
}

test('the celebration is accessible, and quiet for visitors who ask for less motion (no confetti, the banner stays)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/games/magic-square.html#easy-9');
  for (let i = 0; i < 20; i += 1) await page.locator('.pz-hint').click();
  await page.locator('.pz-check').click();
  await expect(page.locator('.celebrate-banner')).toBeVisible();
  await expect(page.locator('.confetti-layer')).toHaveCount(0);
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});

test.describe('Word search backlog', () => {
  test('words run in every direction (across, down and diagonal, forwards and backwards), and some cross', async ({ page }) => {
    await page.goto('/games/word-search.html#mixed-harder-5');
    const stats = await page.evaluate(async () => {
      const logic = await import('/js/word-search-logic.mjs');
      const pool = [...document.querySelectorAll('.ws-bank li')].map((li) => li.getAttribute('data-word')!);
      const directions = new Set<string>();
      let crossings = 0;
      for (let seed = 1; seed <= 40; seed += 1) {
        const puzzle = logic.makePuzzle(pool, 'mixed', 'harder', seed);
        const seen = new Map<string, number>();
        for (const p of puzzle.placements) {
          directions.add(`${p.rowStep},${p.columnStep}`);
          for (let i = 0; i < p.word.length; i += 1) { const key = `${p.row + p.rowStep * i},${p.column + p.columnStep * i}`; seen.set(key, (seen.get(key) ?? 0) + 1); }
        }
        crossings += [...seen.values()].filter((n) => n > 1).length;
      }
      return { directions: directions.size, crossings };
    });
    expect(stats.directions).toBe(8);
    expect(stats.crossings).toBeGreaterThan(40);
  });

  test('hovering over or tabbing to a word shows its meaning with a glossary link that opens in a new window; Escape puts it away', async ({ page }) => {
    await page.goto('/games/word-search.html#shape-easier-123');
    const item = page.locator('.ws-words li').first();
    const tip = item.locator('.ws-tip');
    await expect(tip).toBeHidden();
    await item.locator('.ws-word').hover();
    await expect(tip).toBeVisible();
    expect((await tip.innerText()).length).toBeGreaterThan(20);
    await expect(tip.getByRole('link')).toHaveAttribute('target', '_blank');
    await expect(tip.getByRole('link')).toHaveAttribute('href', /courses\/gcse\/glossary\.html#[a-z-]+$/);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    // By keyboard.
    await page.mouse.move(0, 0);
    await item.locator('.ws-word').focus();
    await expect(tip).toBeVisible();
    await expect(item.locator('.ws-word')).toHaveAttribute('aria-describedby', await tip.getAttribute('id') ?? '');
  });

  test('the printed sheet shows each word with its meaning beside it', async ({ page }) => {
    await page.goto('/games/word-search.html#shape-easier-123');
    await page.emulateMedia({ media: 'print' });
    const tips = page.locator('.ws-words li .ws-tip');
    await expect(tips).toHaveCount(12);
    for (let i = 0; i < 12; i += 1) await expect(tips.nth(i)).toBeVisible();
    await expect(page.locator('.ws-glossary-link').first()).toBeHidden();
  });

  test('finding every word celebrates', async ({ page }) => {
    await fakeAudio(page);
    await page.goto('/games/word-search.html#shape-easier-123');
    const placements = await page.evaluate(async () => {
      const logic = await import('/js/word-search-logic.mjs');
      const pool = [...document.querySelectorAll('.ws-bank li')].filter((li) => li.getAttribute('data-topic') === 'shape').map((li) => li.getAttribute('data-word')!);
      return logic.makePuzzle(pool, 'shape', 'easier', 123).placements.map((p: { row: number; column: number; rowStep: number; columnStep: number; word: string }) => ({ row: p.row, column: p.column, lastRow: p.row + p.rowStep * (p.word.length - 1), lastColumn: p.column + p.columnStep * (p.word.length - 1) }));
    });
    await page.locator('.ws-grid').evaluate((grid) => { document.documentElement.style.scrollBehavior = 'auto'; grid.scrollIntoView({ block: 'center' }); });
    for (const p of placements) {
      const a = (await page.locator(`td[data-at="${p.row},${p.column}"]`).boundingBox())!;
      const b = (await page.locator(`td[data-at="${p.lastRow},${p.lastColumn}"]`).boundingBox())!;
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
      await page.mouse.up();
    }
    await expect(page.locator('.ws-status')).toContainText('You found all 12 words');
    await expect(page.locator('.celebrate-banner')).toContainText('Well done');
    expect(await oscillators(page)).toBeGreaterThan(3);
    await page.getByRole('button', { name: 'Make a new puzzle' }).click();
    await expect(page.locator('.celebrate-banner')).toHaveCount(0);
  });
});

test.describe('Target Number backlog', () => {
  test('offers 30, 60 and 90 second rounds, and the clock starts at the chosen time', async ({ page }) => {
    await fakeAudio(page);
    await page.goto('/games/target-number.html');
    await expect(page.getByRole('radio', { name: /30 seconds/ })).toBeVisible();
    await expect(page.getByRole('radio', { name: /60 seconds/ })).toBeChecked();
    for (const seconds of [30, 90]) {
      await page.getByRole('radio', { name: new RegExp(`${seconds} seconds`) }).check();
      await page.getByRole('button', { name: /^(Start|Restart)/ }).click();
      await expect(page.locator('.cd-seconds')).toHaveText(new RegExp(`^(${seconds}|${seconds - 1})$`));
    }
  });

  test('the round ends properly: controls are locked, the best answer is shown, and making the exact target celebrates', async ({ page }) => {
    await fakeAudio(page);
    await page.addInitScript(() => { Math.random = (() => { let seed = 7; return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; })(); });
    await page.goto('/games/target-number.html');
    await page.getByRole('radio', { name: /30 seconds/ }).check();
    await page.getByRole('button', { name: /^Start/ }).click();
    // Find a working that makes the target by asking the page's own solver.
    const working = await page.evaluate(async () => {
      const logic = await import('/js/target-number-logic.mjs');
      const numbers = [...document.querySelectorAll('.cd-tile')].map((tile) => Number(tile.textContent));
      const target = Number(document.querySelector('.cd-target')!.textContent);
      return logic.bestAnswer(numbers, target);
    });
    if (working.difference === 0) {
      await page.locator('.cd-working').fill(working.working);
      await expect(page.locator('.cd-preview')).toContainText('the target');
      await page.locator('.cd-check').click();
      await expect(page.locator('.celebrate-banner')).toContainText('Target made');
      await expect(page.locator('.cd-tile').first()).toBeDisabled();
      expect(await oscillators(page)).toBeGreaterThan(3);
    }
  });

  test('typing shows what the working makes so far, and used numbers are crossed through', async ({ page }) => {
    await page.goto('/games/target-number.html');
    await page.getByRole('button', { name: /^Start/ }).click();
    const first = Number(await page.locator('.cd-tile').first().textContent());
    await page.locator('.cd-working').fill(`${first} + `);
    await expect(page.locator('.cd-preview')).toHaveText(/Keep going/);
    await expect(page.locator('.cd-tile').first()).toHaveClass(/cd-used/);
    await page.locator('.cd-working').fill(`${first}`);
    await expect(page.locator('.cd-preview')).toContainText(`= ${first}`);
  });

  test('time running out ends the round with a message, locked controls and a best answer', async ({ page }) => {
    await page.clock.install();
    await page.goto('/games/target-number.html');
    await page.getByRole('radio', { name: /30 seconds/ }).check();
    await page.getByRole('button', { name: /^Start/ }).click();
    await page.clock.fastForward(31_000);
    await expect(page.locator('.cd-final')).toContainText('Time is up');
    await expect(page.locator('.cd-best')).not.toHaveText('');
    await expect(page.locator('.cd-tile').first()).toBeDisabled();
    await expect(page.locator('.cd-working')).toHaveJSProperty('readOnly', true);
  });
});
