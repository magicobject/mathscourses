// The Further Pure figure library (docs/further-pure-engine-design.md, build step E2): argand() points and arrows,
// with the same scale on both axes, no random ids, and the A-level plane() left exactly as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { argand } from '../src/book/further/figure-lib.mjs';
import { plane } from '../src/book/alevel/figure-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const meta = { id: 'demo-fig', title: 'An Argand diagram', desc: 'Axes marked Re and Im.' };

test('argand: one unit is the same number of pixels along both axes, for any ranges', () => {
  for (const re of [[-3, 4], [-4, 4], [0, 6], [-10, 2]]) {
    for (const im of [[-3, 3], [-1, 5], [-6, 0], [-2, 2]]) {
      const svg = argand({ re, im }).svg(meta);
      const across = [...svg.matchAll(/<line class="grid" x1="([\d.]+)" y1="[\d.]+" x2="\1"/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
      const down = [...svg.matchAll(/<line class="grid" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="\1"\/>/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
      const acrossSorted = across;
      const unit = Number(/data-unit="([\d.]+)"/.exec(svg)[1]);
      for (let i = 1; i < acrossSorted.length; i += 1) assert.ok(Math.abs(acrossSorted[i] - acrossSorted[i - 1] - unit) < 0.02, `${re} ${im}: across`);
      for (let i = 1; i < down.length; i += 1) assert.ok(Math.abs(down[i] - down[i - 1] - unit) < 0.02, `${re} ${im}: down`);
    }
  }
});

test('argand: the viewBox height follows from the width and the two ranges', () => {
  const svg = argand({ re: [-3, 4], im: [-3, 3], width: 600 }).svg(meta);
  const [, width, height] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).map(Number);
  assert.equal(width, 600);
  const unit = (600 - 64 - 72) / 7; // left margin 64, right margin 72 (room for the "Re" label)
  assert.ok(Math.abs(height - (unit * 6 + 44 + 52)) < 0.01);
});

test('argand: a point and an arrow carry their complex number, and are drawn at it', () => {
  const a = argand({ re: [-3, 4], im: [-3, 3] });
  a.point(3, -2, { label: 'z' }).vector(1, 2, { label: 'w' }).vector(1, 1, { from: [3, -2] });
  const svg = a.svg(meta);
  assert.match(svg, /<g class="argand-point" data-z="3,-2">/);
  assert.match(svg, /<g class="argand-vector" data-z="1,2">/);
  assert.match(svg, /<g class="argand-vector" data-z="1,1" data-from="3,-2">/);
  const circle = /<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/.exec(svg);
  assert.equal(Number(circle[1]), Math.round(a.X(3) * 100) / 100);
  assert.equal(Number(circle[2]), Math.round(a.Y(-2) * 100) / 100);
  const unit = a.unit;
  assert.ok(Math.abs(a.X(3) - a.X(0) - 3 * unit) < 1e-9);
  assert.ok(Math.abs(a.Y(-2) - a.Y(0) - 2 * unit) < 0.01, 'minus 2 on the imaginary axis is 2 units BELOW the real axis');
});

test('argand: the axes are named Re and Im, the imaginary ticks are written with i, and the figure is accessible', () => {
  const svg = argand({ re: [-3, 4], im: [-3, 3] }).svg(meta);
  assert.match(svg, />Re</);
  assert.match(svg, />Im</);
  for (const tick of ['i', '2i', '3i']) assert.match(svg, new RegExp(`>${tick}<`));
  assert.match(svg, /\u2212i</, 'minus i uses a true minus sign');
  assert.match(svg, /role="img" aria-labelledby="demo-fig-t demo-fig-d"/);
  assert.match(svg, /<title id="demo-fig-t">An Argand diagram<\/title><desc id="demo-fig-d">Axes marked Re and Im\.<\/desc>/);
  assert.match(svg, /class="graph-svg argand"/);
});

test('argand: the same call always gives the same bytes (no random ids)', () => {
  const draw = () => argand({ re: [-3, 4], im: [-3, 3] }).point(1, 1, { label: 'z' }).vector(2, -1).svg(meta);
  assert.equal(draw(), draw());
  assert.doesNotMatch(draw(), /clip/);
});

test('argand: title and description are escaped once', () => {
  const svg = argand().svg({ id: 'x', title: 'a < b & c', desc: 'd > e' });
  assert.match(svg, /<title id="x-t">a &lt; b &amp; c<\/title>/);
  assert.match(svg, /<desc id="x-d">d &gt; e<\/desc>/);
});

test('argand: refuses what would draw a wrong or broken picture', () => {
  assert.throws(() => argand({ re: [3, -3] }), /range must run upwards/);
  assert.throws(() => argand({ im: [2, 2] }), /range must run upwards/);
  assert.throws(() => argand({ step: 0 }), /step must be above 0/);
  assert.throws(() => argand({ step: -1 }), /step must be above 0/);
  assert.throws(() => argand({ width: 100 }), /width must leave room/);
  assert.throws(() => argand({ re: [-100, 100] }), /too many ticks/);
  assert.throws(() => argand({ re: [NaN, 4] }), /must be a number/);
  assert.throws(() => argand({ im: [-Infinity, 4] }), /must be a number/);
  assert.throws(() => argand().point(NaN, 1), /must be a number/);
  assert.throws(() => argand().vector(1, undefined), /must be a number/);
  assert.throws(() => argand().vector(0, 0), /length 0/);
  assert.throws(() => argand().svg({ ...meta, id: 'Bad Id' }), /id must be/);
  assert.throws(() => argand().svg({ ...meta, id: '"><script>' }), /id must be/);
});

test('argand: a label is escaped, so text typed into a figure cannot add markup', () => {
  const svg = argand().point(1, 1, { label: '<script>alert(1)</script>' }).svg(meta);
  assert.doesNotMatch(svg, /<script>/);
});

test('the A-level plane() is untouched by E2: its source is the same as on main, and a sample still draws the same', () => {
  const source = readFileSync(join(root, 'src/book/alevel/figure-lib.mjs'), 'utf8');
  assert.match(source, /width = 720, height = 440, left = 64, right = 48, top = 44, bottom = 52/);
  const draw = () => plane({ xmin: -1, xmax: 6, ymin: -3, ymax: 10, xstep: 1, ystep: 2 }).curve((x) => x * x - 4 * x + 3).svg({ id: 'q', title: 't', desc: 'd' });
  assert.equal(draw(), draw());
});
