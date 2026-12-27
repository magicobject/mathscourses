// Numbers in A-level Pure figures that no topic spec pins: the sketching stages and "from the vertex" (quadratics), the two
// indices and surds figures, the point outside a tangent (circles) and the wall (parametric). Each test reads the finished
// SVG back and checks it against facts worked out here from the page's own numbers, not from the figure code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIGURES as QUADRATICS } from '../src/book/alevel/figures/quadratics.mjs';
import { FIGURES as SURDS } from '../src/book/alevel/figures/indices-surds.mjs';
import { FIGURES as CIRCLES } from '../src/book/alevel/figures/circles.mjs';
import { FIGURES as PARAMETRIC } from '../src/book/alevel/figures/parametric.mjs';

const PIXEL_TOLERANCE = 0.1;
const page = (topic) => readFileSync(new URL(`../src/pages/courses/a-level/${topic}.html`, import.meta.url), 'utf8');
const numbersOf = (text) => text.trim().split(/[\s,]+/).map(Number);
const linesOf = (svg, className) => [...svg.matchAll(new RegExp(`<line class="${className}" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"`, 'g'))]
  .map(([, x1, y1, x2, y2]) => ({ x1: +x1, y1: +y1, x2: +x2, y2: +y2 }));
const dotsOf = (svg) => [...svg.matchAll(/<circle class="pt"[^>]*? cx="([^"]+)" cy="([^"]+)"/g)].map(([, x, y]) => ({ x: +x, y: +y }));
const textsOf = (svg) => [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map(([, body]) => body.replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-'));
const pathsOf = (svg) => [...svg.matchAll(/<path class="curve" d="([^"]+)"/g)].map(([, d]) => d.split(/[ML]/).filter(Boolean).map((pair) => { const [x, y] = numbersOf(pair); return { x, y }; }));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const assertNear = (actual, expected, what) => assert.ok(Math.abs(actual - expected) <= PIXEL_TOLERANCE, `${what}: ${actual} is not ${expected}`);

/** The pixel where the two axes cross. */
function originOf(svg) {
  const axes = linesOf(svg, 'axis');
  return { x: axes.find((line) => line.x1 === line.x2).x1, y: axes.find((line) => line.y1 === line.y2).y1 };
}

// ---- quadratics: y = x^2 - 2x - 3 ----
const sketched = (x) => x * x - 2 * x - 3;
const rootOffset = Math.sqrt((-2) ** 2 - 4 * -3) / 2;
const ROOTS = [1 - rootOffset, 1 + rootOffset];
const VERTEX_X = (ROOTS[0] + ROOTS[1]) / 2;

/** Pixels per unit, from the two roots across and the y-intercept down. */
function sketchScale(svg) {
  const origin = originOf(svg);
  const [left, right, intercept] = dotsOf(svg);
  const across = (right.x - left.x) / (ROOTS[1] - ROOTS[0]);
  const up = (intercept.y - origin.y) / -sketched(0);
  assertNear(left.x, origin.x + ROOTS[0] * across, 'left root');
  assertNear(left.y, origin.y, 'left root on the x-axis');
  assertNear(right.y, origin.y, 'right root on the x-axis');
  assertNear(intercept.x, origin.x, 'y-intercept on the y-axis');
  return { origin, across, up };
}

test('the first stage of the sketch marks the two roots and the y-intercept, and no curve', () => {
  const svg = QUADRATICS['quadratics-sketch-intercepts']();
  sketchScale(svg);
  assert.equal(dotsOf(svg).length, 3);
  assert.equal(pathsOf(svg).length, 0);
  for (const wanted of [`(${ROOTS[0]}, 0)`, `(${ROOTS[1]}, 0)`, `(0, ${sketched(0)})`]) assert.ok(textsOf(svg).includes(wanted), wanted);
});

test('the second stage adds the line of symmetry and the vertex', () => {
  const svg = QUADRATICS['quadratics-sketch-vertex']();
  const { origin, across, up } = sketchScale(svg);
  const vertex = dotsOf(svg)[3];
  assertNear(vertex.x, origin.x + VERTEX_X * across, 'vertex across');
  assertNear(vertex.y, origin.y - sketched(VERTEX_X) * up, 'vertex down');
  const [symmetry] = linesOf(svg, 'guide');
  assertNear(symmetry.x1, origin.x + VERTEX_X * across, 'line of symmetry');
  assert.equal(symmetry.x1, symmetry.x2);
  assert.equal(pathsOf(svg).length, 0);
  assert.ok(textsOf(svg).includes(`(${VERTEX_X}, ${sketched(VERTEX_X)})`));
  assert.ok(textsOf(svg).includes(`x = ${VERTEX_X}`));
});

test('the two stages and the finished sketch stand in order inside the worked example', () => {
  const source = page('quadratics');
  const worked = source.indexOf('Sketch {m:y=x^2-2x-3}');
  const places = ['intercepts}', 'vertex}', '}'].map((end) => source.indexOf(`{fig:quadratics-sketch${end === '}' ? end : `-${end}`}`));
  assert.ok(worked >= 0 && worked < places[0] && places[0] < places[1] && places[1] < places[2]);
});

test('"from the vertex" draws the parabola with vertex (1, 2) through (3, 10)', () => {
  const svg = QUADRATICS['quadratics-from-vertex']();
  const origin = originOf(svg);
  const [vertex, through] = dotsOf(svg);
  const across = vertex.x - origin.x;
  const up = (origin.y - vertex.y) / 2;
  assertNear(through.x, origin.x + 3 * across, '(3, 10) across');
  assertNear(through.y, origin.y - 10 * up, '(3, 10) up');
  const stretch = (10 - 2) / (3 - 1) ** 2;
  for (const point of pathsOf(svg)[0].filter((_, i) => i % 40 === 0)) {
    const x = (point.x - origin.x) / across;
    assert.ok(Math.abs((origin.y - point.y) / up - (stretch * (x - 1) ** 2 + 2)) < 0.02, `the curve at x = ${x}`);
  }
});

// ---- indices and surds ----
test('the surd triangle has a right angle and sides in the ratio root 2 : root 3 : root 5', () => {
  const svg = SURDS['indices-surds-not-root-five']();
  const [x1, y1, x2, y2, x3, y3] = numbersOf(/<polygon class="shade" points="([^"]+)"/.exec(svg)[1]);
  const corner = { x: x1, y: y1 };
  const along = { x: x2, y: y2 };
  const above = { x: x3, y: y3 };
  assert.equal(y2, y1);
  assert.equal(x3, x1);
  const unit = distance(corner, along) / Math.sqrt(3);
  assertNear(distance(corner, above), Math.SQRT2 * unit, 'the root 2 side');
  assertNear(distance(along, above), Math.sqrt(5) * unit, 'the root 5 side');
  assert.deepEqual(textsOf(svg), ['\u221a3', '\u221a2', '\u221a5']);
});

test('the square is square, its diagonal joins opposite corners and is labelled 6 cm, and two sides are s', () => {
  const svg = SURDS['indices-surds-square-diagonal']();
  const [, x, y, width, height] = /<rect class="shade" x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/.exec(svg).map(Number);
  assert.equal(width, height);
  assert.deepEqual(linesOf(svg, 'curve'), [{ x1: x, y1: y, x2: x + width, y2: y + height }]);
  assert.deepEqual(textsOf(svg), ['s', 's', '6 cm']);
});

// ---- circles: any other point Q on a tangent is outside ----
test('P is on the circle, Q is on the tangent at P, and CQ is longer than the radius', () => {
  const svg = CIRCLES['circles-tangent-outside']();
  const [contact, centre, other, crossing] = dotsOf(svg);
  const radius = distance(centre, contact);
  for (const point of pathsOf(svg)[0].filter((_, i) => i % 40 === 0)) assertNear(distance(centre, point), radius, 'the circle passes through P');
  const [tangent] = linesOf(svg, 'tangent');
  const direction = { x: tangent.x2 - tangent.x1, y: tangent.y2 - tangent.y1 };
  const offTangent = (point) => Math.abs((point.x - tangent.x1) * direction.y - (point.y - tangent.y1) * direction.x) / Math.hypot(direction.x, direction.y);
  assertNear(offTangent(contact), 0, 'P on the tangent');
  assertNear(offTangent(other), 0, 'Q on the tangent');
  const cosineAtContact = ((contact.x - centre.x) * (other.x - contact.x) + (contact.y - centre.y) * (other.y - contact.y)) / (radius * distance(contact, other));
  assert.ok(Math.abs(cosineAtContact) < 0.001, 'the angle CPQ is a right angle');
  assert.ok(distance(centre, other) > radius + 1, 'CQ is longer than r');
  assertNear(distance(centre, crossing), radius, 'the marked crossing is on the circle');
  assertNear(distance(centre, crossing) + distance(crossing, other), distance(centre, other), 'the marked crossing is on CQ');
});

// ---- parametric: the wall ----
test('the wall runs from (36, 0) to (36, 10) on the scale of the path, and the height of the ball there is not marked', () => {
  const svg = PARAMETRIC['parametric-wall']();
  const origin = originOf(svg);
  const path = pathsOf(svg)[0];
  const range = 12 * (16 / 5); // x = 12t at the time t = 16/5 when y = 16t - 5t^2 returns to 0
  const unit = (path[path.length - 1].x - origin.x) / range; // the figure has equal scales on the two axes
  const [wall] = linesOf(svg, 'line');
  assertNear(wall.x1, origin.x + 36 * unit, 'the wall is at x = 36');
  assertNear(wall.x2, wall.x1, 'the wall is upright');
  assertNear(wall.y1, origin.y, 'the wall stands on the ground');
  assertNear(wall.y2, origin.y - 10 * unit, 'the wall is 10 high');
  assert.equal(dotsOf(svg).length, 1, 'only the launch point is marked');
  assert.ok(textsOf(svg).includes('wall, 10 m'));
});
