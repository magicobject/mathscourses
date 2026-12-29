// The numbers beside a graph's axes (src/book/further/scale-numbers.mjs): a number is never taken out of a picture, it only moves
// beside its own tick, never into shading, and the origin's name keeps off the axes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { originNameClearOfCurves, scaleNumbersOnTop } from '../src/book/further/scale-numbers.mjs';

const tick = (x) => `<line class="tick" x1="${x}" y1="294" x2="${x}" y2="306"/>`;
const xNumber = (x, words) => `<text class="svg-t small" x="${x}" y="332" text-anchor="middle">${words}</text>`;
const upright = (x) => `<line class="curve" x1="${x}" y1="200" x2="${x}" y2="400"/>`;
const SPACING = 48;
const twoTicks = `${tick(100)}${xNumber(100, '\u22121')}${tick(100 + SPACING)}${xNumber(100 + SPACING, '0')}`;

test("the origin's name keeps its own class, so that a figure can still move it or leave it out", () => {
  const svg = `<svg>${tick(100)}<text class="svg-t small" x="88" y="332" text-anchor="end">O</text></svg>`;
  assert.equal(scaleNumbersOnTop(svg), svg);
});

test('a number that a curve runs through steps aside, and never more than a third of the way to the next tick', () => {
  const picture = scaleNumbersOnTop(`<svg>${twoTicks}${upright(116)}</svg>`);
  const moved = /<text class="svg-t small scale-x" x="(-?[\d.]+)" y="332"[^>]*>\u22121</.exec(picture);
  assert.ok(moved, 'the number is drawn on top');
  assert.equal(100 - Number(moved[1]), SPACING / 3);
});

test('a number with no clean place beside its tick is left exactly where and when it was drawn', () => {
  const curves = `${upright(100)}<line class="curve" x1="0" y1="270" x2="400" y2="270"/>`;
  const picture = scaleNumbersOnTop(`<svg>${twoTicks}${curves}</svg>`);
  assert.ok(picture.includes(`${tick(100)}${xNumber(100, '\u22121')}`), picture);
});

test('a number under shading is left under it', () => {
  const shade = '<polygon class="shade" points="60,310 140,310 140,360 60,360"/>';
  const picture = scaleNumbersOnTop(`<svg>${twoTicks}${shade}</svg>`);
  assert.ok(picture.includes(`${tick(100)}${xNumber(100, '\u22121')}`), picture);
});

test("the origin's name is never moved on to an axis: with no clean place it stays", () => {
  const name = '<text class="svg-t small" x="188" y="332" text-anchor="end">O</text>';
  const axes = '<line class="axis" x1="0" y1="300" x2="400" y2="300"/><line class="axis" x1="200" y1="0" x2="200" y2="600"/>';
  const belowTheAxis = '<line class="curve" x1="0" y1="330" x2="190" y2="330"/>';
  const picture = originNameClearOfCurves(`<svg>${axes}${name}${belowTheAxis}</svg>`);
  const [, x, y] = /x="(-?[\d.]+)" y="(-?[\d.]+)" text-anchor="end">O</.exec(picture).map(Number);
  assert.ok(Math.abs(x - 9 - 200) > 9, `"O" at x=${x} sits on the y-axis`);
  assert.ok(y - 22 > 300 || y + 2 < 300, `"O" at y=${y} sits on the x-axis`);
});
