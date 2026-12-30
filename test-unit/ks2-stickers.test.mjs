// The sticker that fills in while a KS2 mission is being done, and the Challenge ribbon (public/js/ks2-stickers.mjs).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { medalSlices, awardSticker, awardRibbon, loadStickers, loadRibbons, STICKER_KEY } from '../public/js/ks2-stickers.mjs';

let saved;
beforeEach(() => {
  saved = new Map();
  globalThis.window = { localStorage: { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value), removeItem: (key) => saved.delete(key) } };
});

/** Twice the area of a polygon written as "x,y x,y ...". */
function doubleArea(points) {
  const corners = points.split(' ').map((corner) => corner.split(',').map(Number));
  return Math.abs(corners.reduce((sum, [x, y], i) => { const [nextX, nextY] = corners[(i + 1) % corners.length]; return sum + x * nextY - nextX * y; }, 0));
}

test('the slices make up the whole medal, whatever the number of parts', () => {
  const whole = doubleArea(medalSlices(1)[0]);
  for (let parts = 2; parts <= 16; parts += 1) {
    const slices = medalSlices(parts);
    assert.equal(slices.length, parts);
    const total = slices.reduce((sum, slice) => sum + doubleArea(slice), 0);
    assert.ok(Math.abs(total - whole) / whole < 0.02, `${parts} parts: ${total} against ${whole}`);
    for (const slice of slices) assert.ok(doubleArea(slice) > (whole / parts) * 0.8, `${parts} parts: a slice is too thin`);
  }
});

test('a ribbon and a sticker are kept side by side, each won once', () => {
  assert.equal(awardRibbon('y3-clocks'), true);
  assert.equal(awardSticker('y3-clocks'), true);
  assert.equal(awardRibbon('y3-clocks'), false);
  assert.equal(awardRibbon('not a mission'), false);
  assert.deepEqual([loadStickers(), loadRibbons()], [['y3-clocks'], ['y3-clocks']]);
});

test('stickers saved before there were ribbons are kept', () => {
  saved.set(STICKER_KEY, JSON.stringify({ earned: ['y4-area'] }));
  assert.deepEqual([loadStickers(), loadRibbons()], [['y4-area'], []]);
  awardRibbon('y4-area');
  assert.deepEqual(loadStickers(), ['y4-area']);
});
