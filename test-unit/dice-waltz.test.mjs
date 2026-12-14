// The dice-waltz box (public/js/dice-waltz.mjs) and its music (public/js/dice-waltz-data.mjs): the table, the bars and
// the rules that turn dice into bars. The browser side is in test/starters.spec.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAR_COUNT, barsFor, formatTotals, parseTotals, playingOrder, rollTwoDice, rollWaltz } from '../public/js/dice-waltz.mjs';
import { WALTZ } from '../public/js/dice-waltz-data.mjs';

test('the table has a row for each total from 2 to 12, sixteen bars each, and uses every bar 1 to 176 once', () => {
  assert.equal(WALTZ.table.length, 11);
  for (const row of WALTZ.table) assert.equal(row.length, BAR_COUNT);
  assert.deepEqual(WALTZ.table.flat().sort((a, b) => a - b), Array.from({ length: 176 }, (_, index) => index + 1));
});

test('the table matches the published game at known cells', () => {
  assert.equal(WALTZ.table[0][0], 96); // total 2, first bar
  assert.equal(WALTZ.table[3][11], 34); // total 5, bar 12 (one widely copied table has 4 here, which repeats a bar)
  assert.equal(WALTZ.table[9][12], 144); // total 11, bar 13
});

test('every bar has both hands, and every note fits inside a bar of three quavers', () => {
  for (let bar = 1; bar <= 176; bar += 1) {
    const music = WALTZ.bars[bar];
    assert.ok(music, `bar ${bar}`);
    for (const hand of ['treble', 'bass', ...(music.bassSecondEnding ? ['bassSecondEnding'] : [])]) {
      assert.ok(music[hand].length > 0, `bar ${bar} ${hand}`);
      for (const [midiNote, start, length] of music[hand]) {
        assert.ok(Number.isInteger(midiNote) && midiNote >= 24 && midiNote <= 96, `bar ${bar} ${hand}: note ${midiNote}`);
        assert.ok(start >= 0 && length > 0 && start + length <= WALTZ.beatsPerBar + 1e-9, `bar ${bar} ${hand}: ${start}+${length}`);
      }
    }
  }
});

test('only the eight-bar ending has a second-time bass, and every bar there has one', () => {
  const eighth = new Set(WALTZ.table.map((row) => row[7]));
  for (let bar = 1; bar <= 176; bar += 1) assert.equal(Boolean(WALTZ.bars[bar].bassSecondEnding), eighth.has(bar), `bar ${bar}`);
});

test('two dice give 1 to 6 each, and a waltz is sixteen rolls', () => {
  const sequence = [0, 0.999, 0.5, 0.17];
  let index = 0;
  assert.deepEqual(rollTwoDice(() => sequence[index++]), [1, 6]);
  assert.deepEqual(rollTwoDice(() => sequence[index++]), [4, 2]);
  assert.equal(rollWaltz().length, BAR_COUNT);
});

test('totals pick bars from the table, and the address form goes both ways', () => {
  const totals = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 7, 7, 7, 7, 7];
  assert.deepEqual(barsFor(WALTZ.table, totals), totals.map((total, position) => WALTZ.table[total - 2][position]));
  assert.deepEqual(parseTotals(formatTotals(totals)), totals);
  for (const bad of ['', '7', '1,2,3', '7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,13', '7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,1', 'a,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7', null]) {
    assert.equal(parseTotals(bad), null, String(bad));
  }
});

test('the bars play as the printed repeats ask: first half twice (two endings), then second half twice', () => {
  const order = playingOrder();
  assert.equal(order.length, 32);
  assert.deepEqual(order.map((step) => step.position), [...[0, 1, 2, 3, 4, 5, 6, 7], ...[0, 1, 2, 3, 4, 5, 6, 7], ...[8, 9, 10, 11, 12, 13, 14, 15], ...[8, 9, 10, 11, 12, 13, 14, 15]]);
  assert.equal(order[7].bass, 'bass');
  assert.equal(order[15].bass, 'bassSecondEnding');
  assert.ok(order.filter((step) => step.bass === 'bassSecondEnding').length === 1);
});

test('the nine bars corrected against two other transcriptions keep their corrections', () => {
  const pitches = (bar, hand) => WALTZ.bars[bar][hand].map(([midiNote]) => midiNote);
  assert.equal(pitches(4, 'bass').at(-1), 47);
  assert.deepEqual(pitches(23, 'bass'), [53, 52, 50, 52, 53, 55]);
  assert.equal(pitches(39, 'bass')[4], 47);
  assert.deepEqual(pitches(44, 'treble').slice(-2), [69, 71]);
  assert.deepEqual(pitches(103, 'bass'), [52, 55]);
  assert.equal(pitches(122, 'bass')[4], 50);
  assert.equal(pitches(132, 'treble')[3], 71);
  assert.equal(pitches(138, 'bass')[4], 48);
  assert.deepEqual(pitches(158, 'bass'), [43]);
});
