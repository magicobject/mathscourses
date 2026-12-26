// Figures for the Further Pure "The scalar product" page (src/pages/courses/further-pure/scalar-product.html).
//
// All belong to lessons. Every arrow and angle is computed from the vectors and points exported below, on a picture with the
// same number of pixels per unit across and up, so a right angle looks like one.
// test-unit/further-scalar-product.test.mjs reads them back.
//   1. to 3. Two arrows from one point: acute (a.b > 0), a right angle (a.b = 0), obtuse (a.b < 0).
//   4. The triangle of the lesson 7 worked example, with the inside angle at B and the outside one that AB and BC measure.
import { plane } from '../../alevel/figure-lib.mjs';

/** The pairs of vectors in the three sign pictures. The right-angle pair is the page's own (2, 0) and (0, 5). */
export const SIGN_PAIRS = Object.freeze({
  acute: Object.freeze({ a: [5, 1], b: [2, 4] }),
  right: Object.freeze({ a: [2, 0], b: [0, 5] }),
  obtuse: Object.freeze({ a: [4, 0], b: [-3, 4] }),
});

/** The corners of the triangle in the worked example "an angle in a triangle". */
export const TRIANGLE = Object.freeze({ A: [1, 2], B: [4, 6], C: [7, 2] });

export const dot = ([ux, uy], [vx, vy]) => ux * vx + uy * vy;
export const angleBetweenDegrees = (u, v) => (Math.acos(dot(u, v) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI;

const WIDTH = 600;
const MARGIN = Object.freeze({ left: 30, right: 30, top: 30, bottom: 30 });
const fmt = (value) => (Math.round(value * 100) / 100).toString();
const add = ([ux, uy], [vx, vy]) => [ux + vx, uy + vy];
const minus = ([ux, uy], [vx, vy]) => [ux - vx, uy - vy];
const directionRadians = ([x, y]) => Math.atan2(y, x);

/** A plane with nothing drawn on it, at the same number of pixels per unit across and up. */
function blankPlane([xmin, xmax], [ymin, ymax]) {
  const unit = (WIDTH - MARGIN.left - MARGIN.right) / (xmax - xmin);
  const height = Math.round((ymax - ymin) * unit + MARGIN.top + MARGIN.bottom);
  return plane({ xmin, xmax, ymin, ymax, width: WIDTH, height, ...MARGIN, grid: false, ticks: false, axes: false });
}

/** An arrow from `from` to `to` (graph units): solid, or dashed for a line carried on. */
function arrow(graph, from, to, { isDashed = false, name }) {
  const startX = graph.X(from[0]);
  const startY = graph.Y(from[1]);
  const tipX = graph.X(to[0]);
  const tipY = graph.Y(to[1]);
  const length = Math.hypot(tipX - startX, tipY - startY);
  const unitX = (tipX - startX) / length;
  const unitY = (tipY - startY) / length;
  const baseX = tipX - 20 * unitX;
  const baseY = tipY - 20 * unitY;
  const head = isDashed ? 'class="arrowhead"' : 'style="fill:var(--strand,var(--navy))"';
  graph.raw(`<g data-arrow="${name}" data-from="${from.join(',')}" data-to="${to.map((value) => +value.toFixed(6)).join(',')}">`
    + `<line class="${isDashed ? 'curve-b' : 'curve'}" x1="${fmt(startX)}" y1="${fmt(startY)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/>`
    + `<polygon ${head} points="${fmt(tipX)},${fmt(tipY)} ${fmt(baseX - 8 * unitY)},${fmt(baseY + 8 * unitX)} ${fmt(baseX + 8 * unitY)},${fmt(baseY - 8 * unitX)}"/></g>`);
}

/** An arc of `radius` graph units about `centre`, from one direction to another the short way. */
function angleArc(graph, centre, radius, fromDirection, toDirection) {
  const start = directionRadians(fromDirection);
  let sweep = directionRadians(toDirection) - start;
  if (sweep > Math.PI) sweep -= 2 * Math.PI;
  if (sweep < -Math.PI) sweep += 2 * Math.PI;
  graph.parametric((t) => centre[0] + radius * Math.cos(t), (t) => centre[1] + radius * Math.sin(t), start, start + sweep, { cls: 'line' });
  return start + sweep / 2;
}

function signPicture({ key, xRange, yRange, verdict, verdictAt, labelA, labelB, title, desc }) {
  const { a, b } = SIGN_PAIRS[key];
  const origin = [0, 0];
  const graph = blankPlane(xRange, yRange);
  arrow(graph, origin, a, { name: 'a' });
  arrow(graph, origin, b, { name: 'b' });
  if (dot(a, b) === 0) {
    const size = 0.4;
    const u = [size * Math.sign(a[0]), 0];
    const v = [0, size * Math.sign(b[1])];
    graph.line(u[0], u[1], u[0], v[1], { cls: 'line' });
    graph.line(u[0], v[1], v[0], v[1], { cls: 'line' });
    graph.text(0.65, 0.55, 'θ', { anchor: 'start' });
  } else {
    const middle = angleArc(graph, origin, 0.8, a, b);
    graph.text(1.25 * Math.cos(middle), 1.25 * Math.sin(middle), 'θ', { dy: 8 });
  }
  graph.text(...labelA, 'a');
  graph.text(...labelB, 'b');
  graph.text(...verdictAt, verdict, { anchor: 'start' });
  return graph.svg({ id: `scalar-product-${key}`, title, desc });
}

export const FIGURES = {
  'scalar-product-acute': () => signPicture({
    key: 'acute',
    xRange: [-1, 8],
    yRange: [-0.6, 4.6],
    labelA: [5.35, 0.8],
    labelB: [1.6, 4.05],
    verdict: 'acute: a.b > 0',
    verdictAt: [3.6, 3],
    title: 'Two arrows a and b from one point with an acute angle theta between them',
    desc: 'Two arrows labelled a and b start at the same point. Arrow a points to the right and slightly up, and arrow b points steeply up and to the right. The angle theta between them is marked with an arc and is less than a right angle. The words say: acute, a.b is greater than 0.',
  }),
  'scalar-product-right': () => signPicture({
    key: 'right',
    xRange: [-2.5, 6.5],
    yRange: [-0.6, 5.6],
    labelA: [2.35, -0.1],
    labelB: [-0.4, 4.7],
    verdict: 'right angle: a.b = 0',
    verdictAt: [1.6, 2.8],
    title: 'Two arrows a and b from one point at a right angle',
    desc: 'Two arrows labelled a and b start at the same point. Arrow a is 2 units long and points to the right. Arrow b is 5 units long and points straight up. A small square marks the right angle theta between them. The words say: right angle, a.b equals 0.',
  }),
  'scalar-product-obtuse': () => signPicture({
    key: 'obtuse',
    xRange: [-4, 6],
    yRange: [-0.8, 4.6],
    labelA: [4.35, -0.1],
    labelB: [-3.4, 3.9],
    verdict: 'obtuse: a.b < 0',
    verdictAt: [0.6, 2.8],
    title: 'Two arrows a and b from one point with an obtuse angle theta between them',
    desc: 'Two arrows labelled a and b start at the same point. Arrow a points to the right. Arrow b points up and to the left. The angle theta between them is marked with an arc and is more than a right angle. The words say: obtuse, a.b is less than 0.',
  }),
  'scalar-product-triangle': () => {
    const { A, B, C } = TRIANGLE;
    const toA = minus(A, B);
    const toC = minus(C, B);
    const onwards = minus(B, A);
    const carried = add(B, [0.6 * onwards[0], 0.6 * onwards[1]]);
    const graph = blankPlane([0.2, 8], [1.2, 8.9]);
    graph.line(A[0], A[1], C[0], C[1], { cls: 'guide' });
    arrow(graph, B, A, { name: 'BA' });
    arrow(graph, B, C, { name: 'BC' });
    arrow(graph, B, carried, { name: 'AB-carried-on', isDashed: true });
    const inside = angleArc(graph, B, 0.8, toA, toC);
    const outside = angleArc(graph, B, 0.65, onwards, toC);
    const degrees = (value) => `${value.toFixed(1)}°`;
    graph.text(B[0] + 1.55 * Math.cos(inside), B[1] + 1.55 * Math.sin(inside), degrees(angleBetweenDegrees(toA, toC)), { dy: 8 });
    graph.text(B[0] + 0.95 * Math.cos(outside), B[1] + 0.95 * Math.sin(outside), degrees(angleBetweenDegrees(onwards, toC)), { anchor: 'start', dy: 8 });
    graph.text(A[0] - 0.2, A[1] - 0.5, 'A', { anchor: 'end' });
    graph.text(B[0] - 0.35, B[1] + 0.1, 'B', { anchor: 'end' });
    graph.text(C[0] + 0.2, C[1] - 0.5, 'C', { anchor: 'start' });
    return graph.svg({
      id: 'scalar-product-triangle',
      title: 'Triangle ABC with the angle inside at B, and the outside angle between AB carried on and BC',
      desc: 'The triangle with corners A at (1, 2), B at (4, 6) and C at (7, 2), so B is at the top. Solid arrows go from B to A and from B to C, and the angle between them inside the triangle is marked 73.7 degrees. The side AB is carried on past B as a dashed arrow. The angle between that dashed arrow and the arrow from B to C, outside the triangle, is marked 106.3 degrees. The two angles add to 180 degrees.',
    });
  },
};
