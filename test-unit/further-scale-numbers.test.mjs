// The numbers beside a graph's axes (src/book/further/scale-numbers.mjs): each must still read as belonging to its own tick, and
// the origin's name is not one of them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scaleNumbersOnTop } from '../src/book/further/scale-numbers.mjs';

const tick = (x) => `<line class="tick" x1="${x}" y1="294" x2="${x}" y2="306"/>`;
const xNumber = (x, words) => `<text class="svg-t small" x="${x}" y="332" text-anchor="middle">${words}</text>`;

test("the origin's name keeps its own class, so that a figure can still move it or leave it out", () => {
  const svg = `<svg>${tick(100)}<text class="svg-t small" x="88" y="332" text-anchor="end">O</text></svg>`;
  assert.equal(scaleNumbersOnTop(svg), svg);
});

test('a number that a curve runs through never steps more than a third of the way to the next tick', () => {
  const spacing = 48;
  const upright = '<line class="curve" x1="100" y1="200" x2="100" y2="400"/>';
  const picture = scaleNumbersOnTop(`<svg>${tick(100)}${xNumber(100, '\u22121')}${tick(100 + spacing)}${xNumber(100 + spacing, '0')}${upright}</svg>`);
  const moved = /x="(-?[\d.]+)"[^>]*>\u22121</.exec(picture);
  if (moved) assert.ok(Math.abs(Number(moved[1]) - 100) <= spacing / 3, `the number stands ${Math.abs(Number(moved[1]) - 100)} from its tick`);
});
