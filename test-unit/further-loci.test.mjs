// The Further Pure figure library, build step E4: loci drawing for argand() (circle, ray, line, wedge and shaded regions), and the
// geometry under it (src/book/further/loci-geometry.mjs). The existing argand figures must draw exactly what they did (the digest in
// further-transform.test.mjs); the loci figures are pinned here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { argand } from '../src/book/further/figure-lib.mjs';
import {
  clipParametric, clipPolygonToRect, clipPolygonToHalfPlane, halfPlanePolygon, discPolygon, circleArcsInRect, wedgePolygon, rectCorners,
} from '../src/book/further/loci-geometry.mjs';

const meta = { id: 'demo-loci', title: 'A locus', desc: 'Axes marked Re and Im with the same scale on both, and a region bounded by a locus.' };
const rect = { xMin: -3, xMax: 5, yMin: -3, yMax: 4 };
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-6, `${message}: ${actual} against ${expected}`);
const area = (points) => Math.abs(points.reduce((sum, [x, y], index) => { const [nextX, nextY] = points[(index + 1) % points.length]; return sum + x * nextY - nextX * y; }, 0)) / 2;
const pixels = (svg, name) => [...svg.matchAll(new RegExp(`<${name}[^>]*>`, 'g'))].map((m) => m[0]);

// ---- geometry ----

test('clipParametric keeps the part of a line, ray or segment inside the rectangle, and nothing for one that misses it', () => {
  assert.deepEqual(clipParametric(0, 0, 1, 0, -Infinity, Infinity, rect), [-3, 5], 'the real axis, both ways');
  assert.deepEqual(clipParametric(0, 0, 1, 0, 0, Infinity, rect), [0, 5], 'a ray going right');
  assert.deepEqual(clipParametric(0, 0, 0, 1, 0, Infinity, rect), [0, 4], 'a ray going up');
  assert.equal(clipParametric(0, 0, 0, -1, 0, Infinity, { ...rect, yMin: 1 }), null, 'a ray pointing away from the rectangle');
  assert.equal(clipParametric(9, 0, 0, 1, -Infinity, Infinity, rect), null, 'a vertical line to the right of it');
  const [t0, t1] = clipParametric(0, 0, 1, 1, -Infinity, Infinity, rect);
  close(t0, -3, 'the diagonal enters at the corner'); close(t1, 4, 'and leaves through the top');
});

test('clipPolygonToRect and halfPlanePolygon cut regions to the rectangle', () => {
  const huge = [[-100, -100], [100, -100], [100, 100], [-100, 100]];
  close(area(clipPolygonToRect(huge, rect)), 8 * 7, 'a big square is cut to the whole picture');
  assert.deepEqual(clipPolygonToRect([[10, 10], [11, 10], [11, 11]], rect), [], 'a polygon outside leaves nothing');
  close(area(halfPlanePolygon(1, 0, 3, 1, rect)), 2 * 7, 'Re z > 3 is the strip from 3 to 5');
  close(area(halfPlanePolygon(1, 0, 3, -1, rect)), 6 * 7, 'Re z < 3 is the strip from -3 to 3');
  close(area(halfPlanePolygon(0, 1, 0, 1, rect)), 8 * 4, 'Im z > 0');
  assert.deepEqual(halfPlanePolygon(1, 0, 9, 1, rect), [], 'Re z > 9 is outside the picture');
  close(area(halfPlanePolygon(1, 1, 0, 1, rect)) + area(halfPlanePolygon(1, 1, 0, -1, rect)), 8 * 7, 'the two sides of a diagonal add up to the whole picture');
  assert.equal(clipPolygonToHalfPlane([[0, 0], [1, 0], [1, 1]], 1, 0, 5, 1).length, 0);
});

test('discPolygon is the disc cut to the picture (an area of pi r squared when it fits)', () => {
  assert.ok(Math.abs(area(discPolygon(1, 0, 2, rect)) - Math.PI * 4) < 0.005 * Math.PI * 4);
  const cut = area(discPolygon(5, 0, 2, rect));
  assert.ok(Math.abs(cut - Math.PI * 4 / 2) < 0.02 * Math.PI * 4, `a disc centred on the edge is half in: ${cut}`);
  assert.deepEqual(discPolygon(20, 20, 1, rect), []);
});

test('circleArcsInRect: a whole circle, a circle cut by one or by four edges, a circle round the picture, and one outside', () => {
  assert.deepEqual(circleArcsInRect(1, 0, 2, rect), { full: true });
  assert.deepEqual(circleArcsInRect(20, 20, 1, rect), { arcs: [] });
  assert.deepEqual(circleArcsInRect(0, 0, 100, rect), { arcs: [] }, 'a huge circle round the picture never enters it');
  const total = ({ arcs }) => arcs.reduce((sum, [from, to]) => sum + (to - from), 0);
  const half = circleArcsInRect(5, 0, 2, rect); // centre on the right edge: the left half is inside
  assert.equal(half.arcs.length, 1);
  close(total(half), Math.PI, 'half the circle');
  const four = circleArcsInRect(1, 0.5, 3.2, { xMin: -2, xMax: 4, yMin: -2, yMax: 3 }); // cut by all four edges: four separate arcs
  assert.equal(four.arcs.length, 4);
  // Every point of every arc really is inside the rectangle, and its distance from the centre is the radius.
  for (const [from, to] of four.arcs) for (let step = 0; step <= 10; step += 1) {
    const angle = from + ((to - from) * step) / 10;
    const [x, y] = [1 + 3.2 * Math.cos(angle), 0.5 + 3.2 * Math.sin(angle)];
    assert.ok(x >= -2 - 1e-6 && x <= 4 + 1e-6 && y >= -2 - 1e-6 && y <= 3 + 1e-6, `(${x}, ${y}) is inside`);
  }
  const wrapping = circleArcsInRect(5, 0, 2, rect); // the arc passes through angle pi, not 0
  close(wrapping.arcs[0][1] - wrapping.arcs[0][0], Math.PI, 'one arc, not two');
  const overTheSeam = circleArcsInRect(-3, 0, 2, rect); // the right half is inside: the arc crosses angle 0 and is still one arc
  assert.equal(overTheSeam.arcs.length, 1);
  close(overTheSeam.arcs[0][1] - overTheSeam.arcs[0][0], Math.PI, 'one arc across the seam');
});

test('wedgePolygon is the region between two rays, cut to the picture', () => {
  close(area(wedgePolygon(0, 0, 0, Math.PI / 2, rect)), 5 * 4, 'the first quadrant of the picture');
  close(area(wedgePolygon(0, 0, Math.PI / 2, Math.PI, rect)), 3 * 4, 'the second quadrant');
  close(area(wedgePolygon(0, 0, 0, Math.PI, rect)), 8 * 4, 'the upper half plane');
  close(area(wedgePolygon(0, 0, 0, (3 * Math.PI) / 2, rect)), 41, 'three quadrants');
  close(area(wedgePolygon(0, 0, 0, Math.PI / 4, rect)), 12, 'a 45 degree wedge: the triangle up to the top edge, then a strip');
  assert.deepEqual(wedgePolygon(20, 20, 0, 1, rect), [], 'a wedge pointing away from the picture');
  assert.equal(rectCorners(rect).length, 4);
});

// ---- the figures ----

test('a circle carries its centre and radius, is solid when included and dashed when strict, and strict needs a label', () => {
  const solid = argand({ re: [-3, 5], im: [-3, 4] }).circle([1, 0], 2, { label: '|z - 1| = 2' }).svg(meta);
  assert.match(solid, /<g class="argand-locus" data-kind="circle" data-centre="1,0" data-r="2" data-strict="false">/);
  assert.match(solid, /<circle class="curve" cx="[\d.]+" cy="[\d.]+" r="[\d.]+"\/>/);
  assert.doesNotMatch(solid, /curve-b/);
  const dashed = argand({ re: [-3, 5], im: [-3, 4] }).circle([1, 0], 2, { strict: true, shade: 'inside', label: '|z - 1| < 2' }).svg(meta);
  assert.match(dashed, /data-strict="true" data-shade="inside"/);
  assert.match(dashed, /<circle class="curve-b"/);
  assert.match(dashed, /<polygon class="shade locus-shade" fill-opacity="0\.55" points="/);
  assert.match(dashed, />\|z − 1\| &lt; 2<\/text>/, 'the label is in the figure');
  assert.throws(() => argand().circle([0, 0], 1, { strict: true }), /dashed \(strict\) boundary needs a label/);
  assert.throws(() => argand().circle([0, 0], 1, { strict: true, label: '   ' }), /needs a label/);
  assert.doesNotThrow(() => argand().circle([0, 0], 1, { strict: false }), 'a solid boundary is not dashing, so no label is forced');
});

test('the drawn circle has the radius the data says, on the figure\'s one scale', () => {
  const a = argand({ re: [-3, 5], im: [-3, 4] });
  const svg = a.circle([1, 0], 2, { label: 'x = 1' }).svg(meta);
  const radius = Number(/<circle class="curve" cx="[\d.]+" cy="[\d.]+" r="([\d.]+)"/.exec(svg)[1]);
  close(radius, 2 * a.unit, 'r = 2 units');
});

test('a circle cut by the picture is drawn as arcs that stay inside it, and the whole picture\'s coordinates are within the viewBox', () => {
  const a = argand({ re: [-3, 5], im: [-3, 4] });
  const svg = a.circle([5, 0], 2, { shade: 'outside', label: '|z - 5| = 2' }).svg(meta);
  assert.match(svg, /<path class="curve" d="M[\d. ]+ A[\d. ]+ 0 0 0 [\d. ]+"\/>/, 'one arc, anticlockwise (sweep 0), not the large arc');
  assert.match(svg, /<path class="shade locus-shade" fill-opacity="0\.55" fill-rule="evenodd" d="M/);
  const [, width, height] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).map(Number);
  const numbersInArcs = [...svg.matchAll(/ d="([^"]+)"/g)].flatMap((m) => m[1].split(/[^\d.-]+/).filter(Boolean).map(Number));
  assert.ok(numbersInArcs.every((value) => value >= -0.01 && value <= Math.max(width, height) + 0.01));
  assert.throws(() => argand({ re: [-3, 5], im: [-3, 4] }).circle([40, 40], 1, { label: 'x = 1' }), /outside the picture/);
  assert.throws(() => argand({ re: [-3, 5], im: [-3, 4] }).circle([0, 0], 50, { label: 'x = 1' }), /whole picture is inside the circle/);
});

test('a ray starts at its point with an open dot, goes the right way, and stops at the edge of the picture', () => {
  const a = argand({ re: [-3, 5], im: [-3, 4] });
  const svg = a.ray([1, 0], Math.PI / 2, { strict: true, label: 'arg(z - 1) < pi/2' }).svg(meta);
  assert.match(svg, /<g class="argand-locus" data-kind="ray" data-from="1,0" data-angle="1.571" data-strict="true">/);
  const [, x1, y1, x2, y2] = /<line class="curve-b" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(svg).map(Number);
  close(x1, a.X(1), 'starts at re = 1'); close(y1, a.Y(0), 'and im = 0'); close(x2, a.X(1), 'goes straight up'); close(y2, a.Y(4), 'to the top of the picture');
  assert.match(svg, /<circle class="pt-open" cx="[\d.]+" cy="[\d.]+" r="7"\/>/);
  assert.doesNotMatch(argand().ray([0, 0], 1, { open: false }).svg(meta), /pt-open/);
  const degrees = argand().ray([0, 0], 45, { unit: 'degrees' }).svg(meta);
  assert.match(degrees, /data-angle="0.785"/);
  assert.throws(() => argand().ray([0, 0], 1, { unit: 'turns' }), /unit must be/);
  assert.throws(() => argand({ re: [-3, 5], im: [-3, 4] }).ray([1, 0], Math.PI, { unit: 'radians', strict: false }).ray([9, 9], 0), /outside the picture/);
  assert.throws(() => argand().ray([0, 0], 1, { strict: true }), /needs a label/);
});

test('lines: Re = c, Im = c, through two points and a perpendicular bisector carry their normalised equation and reach both edges', () => {
  const lineData = (spec, options = {}) => {
    const svg = argand({ re: [-3, 5], im: [-3, 4] }).line(spec, { label: 'L = 1', ...options }).svg(meta);
    return { svg, coefficients: /data-coefficients="([^"]+)"/.exec(svg)[1] };
  };
  assert.equal(lineData({ re: 3 }).coefficients, '1,0,3');
  assert.equal(lineData({ im: -1 }).coefficients, '0,1,-1');
  assert.equal(lineData({ through: [0, 0], to: [3, 3] }).coefficients, '-0.707,0.707,0');
  // The perpendicular bisector of 0 and 2 + 2i is Re + Im = 2: every point on it is the same distance from both.
  assert.equal(lineData({ bisector: [[0, 0], [2, 2]] }).coefficients, '0.707,0.707,1.414');
  const [, x1, y1, x2, y2] = /<line class="curve" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/.exec(lineData({ re: 3 }).svg).map(Number);
  assert.equal(x1, x2, 'vertical'); assert.ok(Math.abs(y1 - y2) > 100, 'a long line');
});

test('a bisector is equidistant from its two points, at every point the drawing passes through', () => {
  const a = argand({ re: [-4, 6], im: [-4, 5] });
  const svg = a.line({ bisector: [[1, 2], [4, -1]] }, { label: 'L = 1' }).svg(meta);
  const [, x1, y1, x2, y2] = /<line class="curve" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/.exec(svg).map(Number);
  for (const share of [0, 0.3, 0.77, 1]) {
    const re = (x1 + share * (x2 - x1) - a.X(0)) / a.unit;
    const im = (a.Y(0) - (y1 + share * (y2 - y1))) / a.unit;
    close(Math.hypot(re - 1, im - 2), Math.hypot(re - 4, im + 1), `equidistant at ${share}`);
  }
});

test('line shading names its side in words and tints the right side', () => {
  const area = (shade, spec) => {
    const svg = argand({ re: [-3, 5], im: [-3, 4] }).line(spec, { label: 'L = 1', shade }).svg(meta);
    const points = /<polygon class="shade locus-shade"[^>]* points="([^"]+)"/.exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
    return { svg, xs: points.map(([x]) => x), ys: points.map(([, y]) => y) };
  };
  const right = area('right', { re: 3 });
  const reference = argand({ re: [-3, 5], im: [-3, 4] });
  assert.ok(right.xs.every((x) => x >= reference.X(3) - 0.01), 'Re z > 3 is drawn to the right of re = 3');
  const below = area('below', { im: 1 });
  assert.ok(below.ys.every((y) => y >= reference.Y(1) - 0.01), 'Im z < 1 is drawn below im = 1 (larger y on the screen)');
  const nearerSecond = area('second', { bisector: [[0, 0], [4, 0]] });
  assert.ok(nearerSecond.xs.every((x) => x >= reference.X(2) - 0.01), 'nearer 4 than 0: right of re = 2');
  const leftOfTravel = area('left', { through: [0, 0], to: [1, 0] });
  assert.ok(leftOfTravel.ys.every((y) => y <= reference.Y(0) + 0.01), 'left of travelling along the real axis is above it');
  assert.match(right.svg, /data-shade="right"/);
  assert.throws(() => argand().line({ re: 3 }, { shade: 'above', label: 'L = 1' }), /shade must be 'right' or 'left'/);
  assert.throws(() => argand().line({ im: 3 }, { shade: 'right', label: 'L = 1' }), /shade must be 'above' or 'below'/);
  assert.throws(() => argand().line({ bisector: [[0, 0], [1, 1]] }, { shade: 'left', label: 'L = 1' }), /shade must be 'second' or 'first'/);
});

test('line input is checked: one way of naming it, two different points, a line that is in the picture', () => {
  assert.throws(() => argand().line({}), /exactly one of/);
  assert.throws(() => argand().line({ re: 1, im: 1 }), /exactly one of/);
  assert.throws(() => argand().line({ banana: 1 }), /exactly one of/);
  assert.throws(() => argand().line(null), /exactly one of/);
  assert.throws(() => argand().line({ re: 'x' }), /number/);
  assert.throws(() => argand().line({ through: [0, 0], to: [0, 0] }), /different/);
  assert.throws(() => argand().line({ bisector: [[1, 1], [1, 1]] }), /different/);
  assert.throws(() => argand().line({ bisector: [[1, 1]] }), /two points/);
  assert.throws(() => argand().line({ through: [0, 0] }), /to must be/);
  assert.throws(() => argand({ re: [-3, 5], im: [-3, 4] }).line({ re: 20 }), /outside the picture/);
  assert.throws(() => argand().line({ re: 1 }, { strict: true }), /needs a label/);
});

test('a wedge shades the region between two rays, draws both rays and an open dot, and turns anticlockwise', () => {
  const a = argand({ re: [-3, 5], im: [-3, 4] });
  const svg = a.wedge([0, 0], 0, Math.PI / 2, { strict: true, label: '0 < arg z < pi/2' }).svg(meta);
  assert.match(svg, /data-kind="wedge" data-from="0,0" data-start="0" data-end="1.571" data-strict="true" data-shade="between"/);
  assert.equal(pixels(svg.split('argand-legend')[0], 'line').filter((line) => line.includes('curve-b')).length, 2, 'two dashed rays');
  const points = /<polygon class="shade locus-shade"[^>]* points="([^"]+)"/.exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
  assert.ok(points.every(([x, y]) => x >= a.X(0) - 0.01 && y <= a.Y(0) + 0.01), 'the first quadrant');
  assert.match(svg, /pt-open/);
  assert.throws(() => a.wedge([0, 0], 1, 1, { label: 'x = 1' }), /end must be above start/);
  assert.throws(() => a.wedge([0, 0], 0, 7, { label: 'x = 1' }), /less than one turn/);
  assert.throws(() => a.wedge([0, 0], 0, 1, { strict: true }), /needs a label/);
  assert.throws(() => a.wedge([0, 0], 0, 1, { unit: 'gradians', label: 'x = 1' }), /unit must be/);
  assert.throws(() => argand({ re: [-3, 5], im: [-3, 4] }).wedge([20, 20], 0, 1, { label: 'x = 1' }), /outside the picture/);
  const degrees = argand().wedge([0, 0], 30, 60, { unit: 'degrees', label: 'x = 1' }).svg(meta);
  assert.match(degrees, /data-start="0.524" data-end="1.047"/);
});

test('each label is a legend row under the plot, beside a sample of its line (dashed or solid, tinted if shaded), and the picture grows to hold it', () => {
  const plain = argand({ re: [-3, 5], im: [-3, 4] });
  const plainHeight = Number(/viewBox="0 0 600 ([\d.]+)"/.exec(plain.svg(meta))[1]);
  assert.doesNotMatch(plain.svg(meta), /argand-legend/, 'no loci, no legend');
  const a = argand({ re: [-3, 5], im: [-3, 4] });
  a.circle([1, 0], 2, { strict: true, shade: 'inside', label: '|z - 1| < 2' }).ray([1, 0], 1, { label: 'arg(z - 1) = 1' }).line({ re: 4 }, { label: '' });
  const svg = a.svg(meta);
  const rows = [...svg.matchAll(/<g class="argand-legend" data-strict="(true|false)">(.*?)<\/g>/g)];
  assert.equal(rows.length, 2, 'a boundary with no words and no dashing has no row');
  assert.equal(rows[0][1], 'true');
  assert.match(rows[0][2], /<rect class="shade locus-shade"/, 'the shaded one has a tinted swatch');
  assert.match(rows[0][2], /<line class="curve-b"/, 'the dashed one has a dashed sample');
  assert.match(rows[0][2], />\|z \u2212 1\| &lt; 2</);
  assert.equal(rows[1][1], 'false');
  assert.doesNotMatch(rows[1][2], /<rect/);
  assert.match(rows[1][2], /<line class="curve"/);
  assert.equal(Number(/viewBox="0 0 600 ([\d.]+)"/.exec(svg)[1]), Math.round((plainHeight + 2 * 36) * 100) / 100, 'two rows of 36 units are added');
  // Every row is inside the picture.
  for (const [, x, y] of svg.matchAll(/<text class="svg-t" x="([\d.]+)" y="([\d.]+)" text-anchor="start">/g)) {
    assert.ok(Number(y) > plainHeight && Number(y) < plainHeight + 72 + 1 && Number(x) > 64, `a legend row at ${x},${y}`);
  }
  assert.throws(() => argand({ re: [-3, 5], im: [-3, 4] }).circle([1, 0], 2, { label: 'a label far too long to fit across this picture at all = 1' }), /too long for the picture/);
  assert.throws(() => argand({ re: [-3, 5], im: [-3, 4] }).circle([1, 0], 2, { label: `${'x'.repeat(29)} = 1` }), /too long/);
  assert.doesNotThrow(() => argand({ re: [-3, 5], im: [-3, 4] }).circle([1, 0], 2, { label: `${'x'.repeat(28)} = 1` }));
});

test('the figure stays free of ids, clip paths and anything not ASCII, so the build checks and the CSP still hold', () => {
  const a = argand({ re: [-3, 5], im: [-3, 4] });
  a.circle([1, 0], 2, { strict: true, shade: 'outside', label: '|z - 1| > 2' }).ray([1, 0], 1, { label: 'r = 1' }).line({ bisector: [[0, 0], [2, 2]] }, { shade: 'first', label: 'b = 1' }).wedge([0, 1], 0.1, 0.9, { label: 'w = 1' });
  const svg = a.svg(meta);
  assert.doesNotMatch(svg, /clip-?path|<clipPath|\bid="(?!demo-loci-[td]")/);
  assert.doesNotMatch(svg.replace('xmlns="http://www.w3.org/2000/svg"', ''), /https?:|href=|<script|<image|url\(/);

  assert.ok(/^[\x20-\x7e−]*$/.test(svg), 'only ASCII and the true minus the label() helper writes');
});

test('the loci figures are drawn exactly as they were when this step was built (a pinned digest of seven figures)', () => {
  const frame = { re: [-3, 5], im: [-3, 4] };
  const figures = [
    argand(frame).circle([1, 0], 2, { strict: true, shade: 'inside', label: '|z - 1| < 2' }),
    argand(frame).circle([5, 0], 2, { shade: 'outside', label: '|z - 5| >= 2' }),
    argand(frame).ray([1, 0], Math.PI / 4, { label: 'arg(z - 1) = pi/4' }),
    argand(frame).line({ re: 3 }, { shade: 'right', label: 'Re z >= 3' }),
    argand(frame).line({ bisector: [[0, 0], [2, 2]] }, { strict: true, shade: 'second', label: '|z| > |z - 2 - 2i|' }),
    argand(frame).line({ im: -1 }, { shade: 'below', label: 'Im z <= -1' }),
    argand(frame).wedge([0, 0], Math.PI / 6, Math.PI / 3, { strict: true, label: 'pi/6 < arg z < pi/3' }),
  ];
  const outputs = figures.map((figure) => figure.svg(meta));
  assert.equal(createHash('sha256').update(outputs.join('\n')).digest('hex'), 'b5eafd9ef14b300031272cf59a89d16b93ff8866287529eb0c15c7dfd3edd77d');
});

test('adding loci changed nothing for figures that do not use them: points and vectors still draw as before', () => {
  const plain = argand({ re: [-3, 4], im: [-3, 3] }).point(3, -2, { label: 'z' }).vector(1, 2, { label: 'w = 1' }).svg(meta);
  assert.doesNotMatch(plain, /argand-locus|locus-shade|curve-b/);
});

// ---- review fixes (PR 25) ----

const arcPaths = (svg) => [...svg.matchAll(/M([\d.-]+) ([\d.-]+) A[\d.]+ [\d.]+ 0 [01] [01] ([\d.-]+) ([\d.-]+)/g)].map((m) => ({ start: `${m[1]} ${m[2]}`, end: `${m[3]} ${m[4]}` }));

test('a circle that touches the picture\'s edge, or barely pokes out of it, still draws a whole ring (no arc whose start and end coincide)', () => {
  const frame = { re: [-4, 4], im: [-4, 4] };
  const bounds = { xMin: -4, xMax: 4, yMin: -4, yMax: 4 };
  assert.deepEqual(circleArcsInRect(0, 0, 4, bounds), { full: true }, 'tangent on all four sides');
  assert.deepEqual(circleArcsInRect(2, 0, 2, bounds), { full: true }, 'tangent on one side');
  const cases = [[[0, 0], 4], [[2, 0], 2], [[0, 0], 4.00000002], [[0, 0], 3.99999999], [[-1, 1], 3], [[0, 0], 4.001], [[0, 0], 4.0004], [[1, 2], 2]];
  for (const [centre, radius] of cases) {
    const svg = argand(frame).circle(centre, radius, { label: '|z| = r' }).svg(meta);
    assert.ok(/<circle class="curve" /.test(svg) || arcPaths(svg).length > 0, `${centre} ${radius} draws a ring`);
    for (const { start, end } of arcPaths(svg)) assert.notEqual(start, end, `${centre} ${radius}: an arc from ${start} to ${end} would not be drawn`);
  }
  // Generic: over a grid of centres and radii, no emitted arc starts and ends at the same drawn point.
  for (let cx = -2; cx <= 2; cx += 0.5) for (let cy = -2; cy <= 2; cy += 0.5) {
    for (const radius of [0.5, 1, 1.5, 2, 2.5, 3, 4 - Math.abs(cx), 4 - Math.abs(cy), 4 + 1e-9, 4 + 1e-4]) {
      if (!(radius > 0)) continue;
      let svg;
      try { svg = argand(frame).circle([cx, cy], radius, { label: '|z| = r' }).svg(meta); } catch (error) { assert.match(error.message, /picture/); continue; }
      for (const { start, end } of arcPaths(svg)) assert.notEqual(start, end, `${cx},${cy} r ${radius}`);
    }
  }
});

test('circle, ray and wedge check their [re, im] pairs and their options with clear messages', () => {
  const a = () => argand();
  assert.throws(() => a().ray([1], 1), /argand\.ray: from must be \[re, im\]/);
  assert.throws(() => a().circle(3, 1), /argand\.circle: centre must be \[re, im\]/);
  assert.throws(() => a().circle([0, 0, 9], 1), /centre must be \[re, im\]/);
  assert.throws(() => a().circle([0, NaN], 1), /centre must be \[re, im\]/);
  assert.throws(() => a().circle(undefined, 1), /centre must be \[re, im\]/);
  assert.throws(() => a().wedge('ab', 0, 1, { label: 'x = 1' }), /argand\.wedge: from must be \[re, im\]/);
  assert.throws(() => a().wedge([0, 0, 1], 0, 1, { label: 'x = 1' }), /from must be \[re, im\]/);
  assert.throws(() => a().circle([0, 0], 1, null), /argand\.circle: options must be an object/);
  assert.throws(() => a().ray([0, 0], 1, 'x'), /argand\.ray: options must be an object/);
  assert.throws(() => a().wedge([0, 0], 0, 1, 5), /argand\.wedge: options must be an object/);
  assert.throws(() => a().circle([0, 0], Infinity), /radius/);
  assert.throws(() => a().ray([0, 0], NaN), /angle/);
});

test('a circle that encloses the whole picture shades it all for "inside", and says so plainly when there is nothing to draw', () => {
  const frame = { re: [-3, 5], im: [-3, 4] };
  const picture = argand(frame);
  const svg = argand(frame).circle([1, 0], 50, { shade: 'inside', label: '|z - 1| < 50', strict: true }).svg(meta);
  const points = /<polygon class="shade locus-shade"[^>]* points="([^"]+)"/.exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
  assert.ok(Math.abs(area(points) - (picture.X(5) - picture.X(-3)) * (picture.Y(-3) - picture.Y(4))) < 1, 'the whole picture is tinted');
  assert.doesNotMatch(svg.split('argand-legend')[0], /class="curve-b"|class="curve"/, 'no ring is visible, so none is drawn');
  assert.match(svg, /data-shade="inside"/);
  assert.throws(() => argand(frame).circle([1, 0], 50, { label: '|z - 1| = 50' }), /whole picture is inside the circle.*nothing of the circle is drawn/);
  assert.throws(() => argand(frame).circle([1, 0], 50, { shade: 'outside', label: '|z - 1| >= 50' }), /whole picture is inside the circle.*nothing is left to shade/);
  assert.throws(() => argand(frame).circle([90, 90], 1, { label: '|z| = 1' }), /circle is outside the picture/);
  assert.throws(() => argand(frame).circle([90, 90], 1, { shade: 'inside', label: '|z| < 1', strict: true }), /circle is outside the picture/);
});

test('a shaded boundary needs a label, and the label must agree with strict', () => {
  const frame = { re: [-3, 5], im: [-3, 4] };
  assert.throws(() => argand(frame).circle([1, 0], 2, { shade: 'inside' }), /shaded boundary needs a label/);
  assert.throws(() => argand(frame).line({ re: 3 }, { shade: 'right', label: '  ' }), /shaded boundary needs a label/);
  assert.throws(() => argand(frame).wedge([0, 0], 0, 1), /needs a label/);
  assert.doesNotThrow(() => argand(frame).circle([1, 0], 2, {}), 'an unshaded, solid, unlabelled boundary is fine');
  for (const text of ['|z - 1| < 2', 'Re z > 3', 'pi/6 < arg z < pi/3']) assert.doesNotThrow(() => argand(frame).circle([1, 0], 2, { strict: true, label: text }), text);
  for (const text of ['|z - 1| <= 2', 'Re z >= 3', '|z - 1| = 2', '|z - 1| ≤ 2', '|z - 1| ≥ 2']) {
    assert.throws(() => argand(frame).circle([1, 0], 2, { strict: true, label: text }), /strict.*< or > and no "="/, text);
    assert.doesNotThrow(() => argand(frame).circle([1, 0], 2, { label: text }), text);
  }
  assert.throws(() => argand(frame).circle([1, 0], 2, { label: '|z - 1| < 2' }), /not strict.*<=, >=/);
  assert.throws(() => argand(frame).circle([1, 0], 2, { strict: true, label: 'the circle' }), /strict.*< or > and no "="/);
  assert.throws(() => argand(frame).ray([1, 0], 1, { label: 'a ray' }), /not strict.*<=, >=/);
});

test('a label can never run past the picture, even in the widest letters', () => {
  const frame = { re: [-3, 5], im: [-3, 4] };
  const longestAccepted = (letter) => {
    let accepted = 0;
    for (let length = 1; length < 80; length += 1) {
      try { argand(frame).circle([1, 0], 2, { label: `${letter.repeat(length)} = 1` }); accepted = length; } catch (error) { assert.match(error.message, /too long/); break; }
    }
    return accepted;
  };
  for (const letter of ['W', 'M', '@', '%', 'm', 'w', 'i', '0']) assert.ok(longestAccepted(letter) >= 1 && longestAccepted(letter) < 79, letter);
  // The text starts 126 units in and the picture is 600 wide. In 24-unit bold type the widest capitals measure about 26 units each in the browser.
  const widestCapitals = longestAccepted('W');
  assert.ok(126 + widestCapitals * 27 + 4 * 14 <= 600, `${widestCapitals} W characters would run past the picture`);
});

test('the wedge error says how to cross the cut', () => {
  assert.throws(() => argand().wedge([0, 0], 5, 1, { label: 'x = 1' }), /add 2\*pi \(or 360 degrees\) to end/);
  assert.throws(() => argand().wedge([0, 0], 300, 30, { unit: 'degrees', label: 'x = 1' }), /add 2\*pi \(or 360 degrees\) to end/);
});
