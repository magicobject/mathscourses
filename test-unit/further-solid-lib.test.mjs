// The drawing helpers for solids and surfaces (src/book/further/solid-lib.mjs): the shapes read back from the drawn SVG must be
// the ones the function gives, and a bad call must throw rather than draw something wrong.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plane } from '../src/book/alevel/figure-lib.mjs';
import { solidOfRevolution, discSlice, surfacePicture, TILT } from '../src/book/further/solid-lib.mjs';

const near = (a, b, tolerance = 0.02) => Math.abs(a - b) <= tolerance;
const numbers = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
/** The points of an "M x y L x y ..." path. */
const pathPoints = (d) => { const all = numbers(d); return Array.from({ length: all.length / 2 }, (_, index) => [all[2 * index], all[2 * index + 1]]); };
const words = { id: 'test-picture', title: 'A picture', desc: 'A picture for a test.' };

test('a solid about the x-axis has the curve above, its mirror image below, and sections with the radius the function gives', () => {
  const graph = plane({ xmin: -1, xmax: 5, ymin: -3, ymax: 3, width: 600, height: 600 });
  const svg = solidOfRevolution(graph, { radius: Math.sqrt, axis: 'x', from: 0, to: 4, sections: [1] }).svg(words);
  const curve = pathPoints(/class="curve" d="([^"]+)"/.exec(svg)[1]);
  const mirror = pathPoints(/class="curve-b" d="([^"]+)"/.exec(svg)[1]);
  assert.equal(curve.length, mirror.length);
  curve.forEach(([x, y], index) => {
    const t = (4 * index) / (curve.length - 1);
    assert.ok(near(x, graph.X(t)) && near(y, graph.Y(Math.sqrt(t))), `the curve at x = ${t}`);
    assert.ok(near(mirror[index][0], x) && near(mirror[index][1], graph.Y(-Math.sqrt(t))), `the mirror image at x = ${t}`);
  });
  const sections = [...svg.matchAll(/class="solid-section" data-at="([^"]+)" data-radius="([^"]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(sections, [[1, 1], [4, 2]], 'no section at the tip, where the radius is 0');
  const [, rx, ry] = /data-at="4"[\s\S]*?A([\d.]+) ([\d.]+)/.exec(svg).map(Number);
  assert.ok(near(ry, graph.Y(0) - graph.Y(2)) && near(rx, TILT * ry), 'the end is an oval as tall as the solid');
});

test('the far half of an inner section is dashed, and the end that faces us is drawn whole', () => {
  const graph = plane({ xmin: -4, xmax: 4, ymin: 0, ymax: 10 });
  const svg = solidOfRevolution(graph, { radius: Math.sqrt, axis: 'y', from: 1, to: 9, sections: [4] }).svg(words);
  const halves = Object.fromEntries([...svg.matchAll(/data-at="([^"]+)" data-radius="[^"]+"><path class="(\w+)"[^>]*><path class="(\w+)"/g)].map((found) => [found[1], [found[2], found[3]]]));
  assert.deepEqual(halves, { 1: ['guide', 'line'], 4: ['guide', 'line'], 9: ['line', 'line'] });
  const curve = pathPoints(/class="curve" d="([^"]+)"/.exec(svg)[1]);
  assert.ok(near(curve[0][0], graph.X(1)) && near(curve[0][1], graph.Y(1)), 'about the y-axis the radius is measured across');
  assert.ok(near(curve.at(-1)[0], graph.X(3)) && near(curve.at(-1)[1], graph.Y(9)));
});

test('a disc is a short cylinder: its two faces are its thickness apart and have its radius', () => {
  const graph = plane({ xmin: 0, xmax: 6, ymin: -3, ymax: 3 });
  const disc = discSlice(graph, { radius: 2, axis: 'x', from: 1, to: 1.5 });
  assert.ok(near(disc.centre[0], graph.X(1.5)) && near(disc.centre[1], graph.Y(0)));
  assert.ok(near(disc.faceEdges[0][1], graph.Y(2)) && near(disc.faceEdges[1][1], graph.Y(-2)));
  assert.ok(near(disc.faceEdges[0][0] - disc.behindEdges[0][0], graph.X(1.5) - graph.X(1)));
});

const bowl = (x, y) => x * x + 2 * y * y;
const bowlPicture = () => surfacePicture({ f: bowl, x: [-2, 2], y: [-1.5, 1.5], heightScale: 0.2, axes: { x: 3, y: 2.5, z: 12 } });

test('a cut and a point lie on the surface, at the place the drawing rule gives', () => {
  const picture = bowlPicture();
  picture.cut({ y: 1 }).point(1, 1, { label: 'P' });
  const svg = picture.svg(words);
  assert.match(svg, /data-held="y" data-value="1"/);
  assert.match(svg, /data-point="1,1,3"/);
  const drawn = [...(/class="surface-cut"[^>]*>([\s\S]*?)<\/g>/.exec(svg)[1]).matchAll(/ d="([^"]+)"/g)].flatMap((found) => pathPoints(found[1]));
  assert.ok(drawn.length > 100);
  const expected = Array.from({ length: 161 }, (_, index) => { const x = -2 + index / 40; return picture.at([x, 1, bowl(x, 1)]); });
  for (const [x, y] of drawn) assert.ok(expected.some((point) => near(point[0], x) && near(point[1], y)), `(${x}, ${y}) is a point of the cut`);
});

test('what the surface hides is worked out from the surface', () => {
  const { isHidden } = bowlPicture();
  assert.equal(isHidden([0, 0, 12]), false, 'a point high above the middle of the bowl is seen');
  assert.equal(isHidden([0, 1, 0]), true, 'a point under the bowl is hidden');
  assert.equal(isHidden([0, 1, bowl(0, 1)]), false, 'the inside of the back wall is seen');
});

test('a wrong call throws', () => {
  const graph = plane({});
  assert.throws(() => solidOfRevolution(graph, { radius: Math.sqrt, axis: 'z', from: 0, to: 1 }), /axis/);
  assert.throws(() => solidOfRevolution(graph, { radius: Math.sqrt, axis: 'x', from: 2, to: 1 }), /from and to/);
  assert.throws(() => solidOfRevolution(graph, { radius: Math.sqrt, axis: 'x', from: -1, to: 1 }), /radius/);
  assert.throws(() => solidOfRevolution(graph, { radius: Math.sqrt, axis: 'x', from: 0, to: 4, sections: [4] }), /not between/);
  assert.throws(() => discSlice(graph, { radius: 0, axis: 'x', from: 0, to: 1 }), /above 0/);
  assert.throws(() => bowlPicture().cut({ x: 1, y: 1 }), /one of/);
  assert.throws(() => bowlPicture().svg({ id: 'test-picture', title: '', desc: '' }), /title/);
});
