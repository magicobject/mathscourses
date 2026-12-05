// The Further Pure figure library, build step E3: transform(M) draws a shape and its image under a 2 by 2 matrix, with the
// same scale on both axes (a rotation must look like a rotation), and argand() is left exactly as E2 made it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { transform, argand } from '../src/book/further/figure-lib.mjs';

const meta = { id: 'demo-transform', title: 'A transformation', desc: 'A shape and its image on axes with the same scale.' };
const numbers = (text) => text.split(' ').map((pair) => pair.split(',').map(Number));

test('transform: the unit square, its image under the matrix, and the images of i and j are drawn and carry their data', () => {
  const svg = transform([[2, 1], [0, 1]]).svg(meta);
  assert.match(svg, /data-matrix="2,1,0,1"/);
  assert.match(svg, /<g class="transform-object" data-points="0,0 1,0 1,1 0,1">/);
  assert.match(svg, /<g class="transform-image" data-points="0,0 2,0 3,1 1,1">/);
  assert.match(svg, /<g class="transform-basis" data-column="1" data-z="2,0">/);
  assert.match(svg, /<g class="transform-basis" data-column="2" data-z="1,1">/);
});

test('transform: image = M times point, for rotations, reflections, enlargements and a singular matrix', () => {
  const cases = [
    [[0, -1], [1, 0], '0,0 0,1 -1,1 -1,0'],
    [[0, 1], [1, 0], '0,0 0,1 1,1 1,0'],
    [[3, 0], [0, 3], '0,0 3,0 3,3 0,3'],
    [[1, 2], [2, 4], '0,0 1,2 3,6 2,4'],
  ];
  for (const [first, second, image] of cases) {
    const svg = transform([first, second], { x: [-4, 8], y: [-4, 8] }).svg(meta);
    assert.match(svg, new RegExp(`class="transform-image" data-points="${image}"`), `${first} ${second}`);
  }
});

test('transform: a shape of the caller’s own and its image, with decimal and negative coordinates', () => {
  const t = transform([[0.5, 0], [0, -1]], { square: false });
  t.shape([[1, 1], [3, 1], [2, 3]], { label: 'T' });
  const svg = t.svg(meta);
  assert.match(svg, /class="transform-object" data-points="1,1 3,1 2,3"/);
  assert.match(svg, /class="transform-image" data-points="0.5,-1 1.5,-1 1,-3"/);
  assert.doesNotMatch(svg, /data-points="0,0 1,0 1,1 0,1"/, 'square: false leaves the unit square out');
});

test('transform: one unit is the same number of pixels along both axes, for any ranges', () => {
  for (const x of [[-3, 4], [-4, 4], [0, 6], [-10, 2]]) {
    for (const y of [[-3, 3], [-1, 5], [-6, 0], [-2, 2]]) {
      const svg = transform([[1, 0], [0, 1]], { x, y, square: false, basis: false }).svg(meta);
      const across = [...svg.matchAll(/<line class="grid" x1="([\d.]+)" y1="[\d.]+" x2="\1"/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
      const down = [...svg.matchAll(/<line class="grid" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="\1"\/>/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
      const unit = Number(/data-unit="([\d.]+)"/.exec(svg)[1]);
      for (let i = 1; i < across.length; i += 1) assert.ok(Math.abs(across[i] - across[i - 1] - unit) < 0.02, `${x} ${y}: across`);
      for (let i = 1; i < down.length; i += 1) assert.ok(Math.abs(down[i] - down[i - 1] - unit) < 0.02, `${x} ${y}: down`);
    }
  }
});

test('transform: the drawn corners are where the data says (the square’s corner (1, 1) at 1 unit right and 1 unit up of the origin)', () => {
  const t = transform([[2, 0], [0, 2]]);
  const svg = t.svg(meta);
  const drawn = /<g class="transform-object"[^>]*><polygon class="curve-b" points="([^"]+)"/.exec(svg)[1];
  const corners = numbers(drawn);
  assert.equal(corners.length, 4);
  assert.ok(Math.abs(corners[2][0] - corners[0][0] - t.unit) < 0.02);
  assert.ok(Math.abs(corners[0][1] - corners[2][1] - t.unit) < 0.02, 'up on the page is a smaller y');
});

test('transform: the title and description are the caller’s own, with unique ids, and no random ids anywhere', () => {
  const first = transform([[1, 1], [0, 1]]).svg(meta);
  const second = transform([[1, 1], [0, 1]]).svg(meta);
  assert.equal(first, second, 'the same input draws the same figure every time');
  assert.match(first, /aria-labelledby="demo-transform-t demo-transform-d"/);
  assert.doesNotMatch(first, /clip-[a-z0-9]{6}/);
  assert.match(first, /<svg [^>]*class="graph-svg transform"/);
  assert.match(first, /role="img"/);
});

test('transform: refuses what would draw badly or hide a mistake', () => {
  assert.throws(() => transform([[1, 2, 3], [4, 5, 6]]), /2 by 2/);
  assert.throws(() => transform([[1, 2]]), /2 by 2/);
  assert.throws(() => transform([[1, 'a'], [3, 4]]), /number/);
  assert.throws(() => transform([[1, Infinity], [3, 4]]), /number/);
  assert.throws(() => transform('mat'), /2 by 2/);
  assert.throws(() => transform([[1, 0], [0, 1]], { x: [3, -3] }), /range/);
  assert.throws(() => transform([[1, 0], [0, 1]], { x: [-1000, 1000] }), /too many ticks/);
  assert.throws(() => transform([[1, 0], [0, 1]]).svg({ id: 'Bad Id', title: 'a', desc: 'b' }), /id must be/);
  assert.throws(() => transform([[1, 0], [0, 1]]).shape([[1, 1]]), /at least 3 points/);
  assert.throws(() => transform([[1, 0], [0, 1]]).shape([[1, 1], [2, 'x'], [3, 4]]), /number/);
});

test('argand draws what it did when transform() shared its scale and arrow code, apart from the wider right margin that stops the "Re" label being clipped (a pinned digest of nine figures)', () => {
  const outputs = [];
  for (const re of [[-3, 4], [-4, 4], [0, 6]]) {
    for (const im of [[-3, 3], [-1, 5], [-6, 0]]) {
      const a = argand({ re, im });
      a.point(1, 1, { label: 'z' }).vector(1, 2, { label: 'w', side: -1 }).vector(0.5, -1, { from: [1, 1] });
      outputs.push(a.svg({ id: 'g', title: 't', desc: 'd' }));
    }
  }
  assert.equal(createHash('sha256').update(outputs.join('\n')).digest('hex'), 'edd8fbebb16245f8cf7996815d4bcf872cf2dbb38120a666609e350ccf669f5c');
});

test('svg() refuses an empty or blank title or description, for transform and argand', () => {
  for (const make of [() => transform([[1, 0], [0, 1]]), () => argand()]) {
    assert.throws(() => make().svg({ id: 'x', title: '', desc: 'd' }), /title and a description/);
    assert.throws(() => make().svg({ id: 'x', title: 't', desc: '   ' }), /title and a description/);
    assert.throws(() => make().svg({ id: 'x', title: 't' }), /title and a description/);
    assert.doesNotThrow(() => make().svg({ id: 'x', title: 't', desc: 'd' }));
  }
});

test('the "Re" label of an Argand diagram ends inside the picture', () => {
  for (const width of [400, 600, 720]) {
    const svg = argand({ width }).svg({ id: 'g', title: 't', desc: 'd' });
    const labelStart = Number(/<text class="svg-t alt" x="([\d.]+)"[^>]*>Re<\/text>/.exec(svg)[1]);
    // The label is set in 32px type (two letters, about 44 units wide) at the largest.
    assert.ok(labelStart + 44 <= width - 8, `width ${width}: the label starts at ${labelStart}`);
  }
});
