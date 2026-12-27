// Figures for the Further Pure "Distances" page (src/pages/courses/further-pure/vector-distances.html).
//
// Every picture is a static drawing of space made with the A-level course's rule (src/book/alevel/figures/vectors-3d.mjs): the
// y-axis points to the right, the z-axis up, and the x-axis comes towards you, drawn down and to the left. A plane is drawn FROM
// its equation as a four-sided patch (patchCorners() from the planes figures), a line as an arrow from its equation, and the
// shortest distance as a dashed segment between two marked points. Each arrow and segment carries its start and its vector as
// data-from and data-vec, which test-unit/further-vector-distances.test.mjs reads back: every foot must be the foot of the
// perpendicular worked out again from the equations, and every dashed segment must be at right angles to what it measures.
// No script and no request: plain inline SVG.
//
// A drawing of space is not to scale along the x-axis and right angles do not look like right angles, so a shortest distance does not
// look perpendicular. The figure that asks a question says that the picture cannot decide it.
import { scene, arrow, guide, edge, mark, finish, r } from '../../alevel/figures/vectors-3d.mjs';
import { plane } from '../../alevel/figure-lib.mjs';
import { patchCorners, footOnPlane } from './vector-planes.mjs';
import { shadeFace, equalMarks, squareCorner, words } from '../space-lib.mjs';

/** The lines, planes and points each picture shows, written once, so the picture and the page print the same numbers. */
export const SHAPES = {
  // lesson 1: the point P and the line r = a + t d; F is the foot of the perpendicular (t = 1)
  pointLine: { line: { point: r(1, 0, 2), direction: r(1, 2, 2) }, P: r(4, 0, 5), foot: r(2, 2, 4) },
  // lesson 2: the plane 2x + y + 2z = 5 and the point P; F is the foot of the perpendicular
  pointPlane: { plane: { normal: r(2, 1, 2), k: 5, point: r(1, 1, 1), inPlane: [r(1, 0, -1), r(0, 2, -1)], reach: [1.3, 0.6] }, P: r(3, 2, 3), foot: r(1, 1, 1) },
  // lesson 3: the two parallel planes of the worked example, both written with the normal (2, -1, 2), and a point A on the first
  parallelPlanes: { normal: r(2, -1, 2), first: 3, second: 9, A: r(1, 3, 2), inPlane: [r(1, 2, 0), r(1, 0, -1)], sheets: { first: { reach: [0.62, 0.42], shift: [0.47, 0.2] }, second: { reach: [0.75, 0.6], shift: [-0.6, 0] } } },
  // lesson 3 (a question): the plane 2x + y + 2z = 19 and a line r = (1, 1, 2) + t (1, 0, -1) that lies alongside it
  alongside: { plane: { normal: r(2, 1, 2), k: 19, point: r(4, 1, 5), inPlane: [r(1, 0, -1), r(0, 2, -1)], reach: [1.2, 0.7] }, line: { point: r(1, 1, 2), direction: r(1, 0, -1) }, P: r(1, 1, 2) },
  // lesson 4: two skew lines; A is on l1 at s = 1 and B is on l2 at t = 1
  skew: { first: { point: r(1, 0, 2), direction: r(0, -1, 1) }, second: { point: r(0, 2, 5), direction: r(2, -1, 0) }, A: r(1, -1, 3), B: r(2, 1, 5) },
};

const along = (point, direction, t) => point.map((entry, axis) => entry + t * direction[axis]);
const between = (from, to) => to.map((entry, axis) => entry - from[axis]);

/** Draw a plane as the outline of its patch. `name` names the four edges (name-1 to name-4). */
function patch(picture, name, plane) {
  const corners = patchCorners(plane);
  corners.forEach((from, index) => edge(picture, { name: `${name}-${index + 1}`, from, to: corners[(index + 1) % 4] }));
}

/** The part of the line r = point + t direction from t = from to t = to, as an arrow (so it also shows which way t increases). */
function lineArrow(picture, { name, line, from, to, text = '', at = 0.5, cls = 'curve' }) {
  arrow(picture, { name, from: along(line.point, line.direction, from), vec: line.direction.map((entry) => entry * (to - from)), text, cls, t: at });
}

const two = (value) => (Math.round(value * 100) / 100).toString();
/** Lesson 4, second picture: the view turned so that n = (1, 2, 2) points straight up. A unit along n is drawn as cos 20 of a unit, and depth
 * as sin 20, so the two lines keep different slopes. It gives [to the right, up], measured from the point (1, 0, 2) of l_1. */
export function turnedView(point) {
  const offset = point.map((entry, axis) => entry - SHAPES.skew.first.point[axis]);
  const measuredAlong = (direction) => offset.reduce((sum, entry, axis) => sum + entry * direction[axis], 0) / Math.hypot(...direction);
  const [level, other, upwards] = [measuredAlong([-2, 0, 1]), measuredAlong([2, -5, 4]), measuredAlong([1, 2, 2])]; // three directions at right angles
  const [round, tilt] = [(-50 * Math.PI) / 180, (20 * Math.PI) / 180];
  return [level * Math.cos(round) + other * Math.sin(round), upwards * Math.cos(tilt) + (other * Math.cos(round) - level * Math.sin(round)) * Math.sin(tilt)];
}

export const FIGURES = {
  // ---- lesson 1: the shortest distance from a point to a line ----
  'vector-distances-point-line': () => {
    const { line, P, foot } = SHAPES.pointLine;
    const st = scene('vector-distances-point-line', { axes: { x: 4, y: 3, z: 5 }, maxUnit: 100 });
    lineArrow(st, { name: 'l', line, from: -0.5, to: 2, text: 'l', at: 0.1 });
    guide(st, { name: 'shortest', from: P, vec: between(P, foot) });
    mark(st, { name: 'P', at: P, text: 'P' });
    mark(st, { name: 'F', at: foot, text: 'F' });
    return finish(st, {
      title: 'A point P, a straight line l, and the shortest distance from P to l',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A straight line l, r = (1, 0, 2) + t times (1, 2, 2), is drawn with an arrow showing the way t increases. A point P is at (4, 0, 5), off the line. A dashed segment joins P to the point F of the line at (2, 2, 4), and it is the shortest way from P to the line: it meets the line at a right angle at F. The picture is not to scale along the x-axis, so the right angle does not look like a right angle.',
    });
  },

  // ---- lesson 1, method 2: the parallelogram on AP and d, whose height is PF ----
  'vector-distances-parallelogram': () => {
    const { line, P, foot } = SHAPES.pointLine;
    const A = line.point;
    const fourth = along(P, line.direction, 1);
    const st = scene('vector-distances-parallelogram', { axes: { x: 1, y: 2, z: 5 }, maxUnit: 100, maxH: 700 });
    const corners = [A, along(A, line.direction, 1), fourth, P];
    shadeFace(st, { name: 'parallelogram', corners });
    edge(st, { name: 'far-1', from: corners[1], to: fourth });
    edge(st, { name: 'far-2', from: P, to: fourth });
    edge(st, { name: 'line', from: along(A, line.direction, -0.5), to: along(A, line.direction, 1.7) });
    arrow(st, { name: 'd', from: A, vec: line.direction, text: 'd' });
    arrow(st, { name: 'AP', from: A, vec: between(A, P), text: 'AP', cls: 'curve-c' });
    guide(st, { name: 'height', from: P, vec: between(P, foot) });
    words(st, { name: 'height', at: along(P, between(P, foot), 0.385), text: 'height', dy: -17 });
    const unit = (vec) => { const size = Math.hypot(...vec); return vec.map((entry) => entry / size); };
    squareCorner(st, { name: 'F', corner: foot, u: unit(between(foot, A)), v: unit(between(foot, P)), size: 0.75 });
    mark(st, { name: 'A', at: A });
    words(st, { name: 'A', at: A, text: 'A', dx: -38, dy: 8 });
    for (const [name, at] of [['P', P], ['F', foot]]) mark(st, { name, at, text: name });
    return finish(st, {
      title: 'The parallelogram with sides AP and d, whose height is the distance from P to the line',
      desc: 'Three axes meet at the origin O, (0, 0, 0). The same line and the same point P, (4, 0, 5), as in the picture before. The point A of the line is at (1, 0, 2). An arrow d goes from A along the line, by (1, 2, 2), and an arrow A P goes from A to P. The parallelogram with d and A P as two of its sides is shaded. A dashed segment, labelled height, goes from P to the point F of the line at (2, 2, 4), with a square mark for the right angle there. In this picture F is also the tip of d. The picture is not to scale along the x-axis, so the right angle does not look like a right angle.',
    });
  },

  // ---- lesson 2: the shortest distance from a point to a plane ----
  'vector-distances-point-plane': () => {
    const { plane, P, foot } = SHAPES.pointPlane;
    const st = scene('vector-distances-point-plane', { axes: { x: 4, y: 3, z: 4 }, maxUnit: 105 });
    patch(st, 'plane', plane);
    guide(st, { name: 'shortest', from: P, vec: between(P, foot) });
    mark(st, { name: 'P', at: P, text: 'P' });
    mark(st, { name: 'F', at: foot, text: 'F' });
    return finish(st, {
      title: 'A point P above a plane, and the shortest distance from P to the plane',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A flat four-sided patch of the plane 2x + y + 2z = 5 is drawn. A point P is at (3, 2, 3), off the plane, on the side that the normal vector (2, 1, 2) points to. A dashed segment joins P to the point F of the plane at (1, 1, 1), and it is the shortest way from P to the plane: it is along the normal, so it meets the plane at a right angle at F. The picture is not to scale along the x-axis, so the right angle does not look like a right angle.',
    });
  },

  // ---- lesson 3: two parallel planes, and the distance between them measured along their shared normal ----
  'vector-distances-parallel-planes': () => {
    const { normal, first, second, A, inPlane, sheets } = SHAPES.parallelPlanes;
    const B = footOnPlane(A, { normal, k: second });
    const st = scene('vector-distances-parallel-planes', { axes: { x: 1, y: 2, z: 3 }, maxUnit: 120, maxH: 600 });
    // The second plane is nearer to the reader, so it is drawn last. The sheets are moved apart, so that most of AB crosses the space between them.
    for (const [name, k, point] of [['first', first, A], ['second', second, B]]) {
      const sheet = { normal, k, point: along(along(point, inPlane[0], sheets[name].shift[0]), inPlane[1], sheets[name].shift[1]), inPlane, reach: sheets[name].reach };
      shadeFace(st, { name, corners: patchCorners(sheet) });
      patch(st, name, sheet);
    }
    guide(st, { name: 'shortest', from: A, vec: between(A, B) });
    words(st, { name: 'shortest', at: along(A, between(A, B), 0.5), text: 'distance', dx: 18, dy: -14, anchor: 'start' });
    arrow(st, { name: 'n', from: B, vec: normal.map((entry) => entry * 0.5), cls: 'curve-c' });
    words(st, { name: 'n', at: along(B, normal, 0.25), text: 'n', dx: 20, dy: -20 });
    mark(st, { name: 'A', at: A });
    words(st, { name: 'A', at: A, text: 'A', dx: 25, dy: 21 });
    mark(st, { name: 'B', at: B });
    words(st, { name: 'B', at: B, text: 'B', dx: -20, dy: 42 });
    return finish(st, {
      title: 'Two parallel planes, and the distance between them measured along the normal they share',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two flat shaded four-sided sheets that never meet are parts of the planes 2x - y + 2z = 3 and 2x - y + 2z = 9. The point A at (1, 3, 2) is on the first plane, near the left edge of its sheet. A dashed segment A B, labelled distance, crosses the space between the sheets. It goes along the direction (2, -1, 2) to the point B of the second plane. From B an arrow n goes on in the same direction: it is along the normal that both planes share. The picture is not to scale along the x-axis, so the segment does not look perpendicular to the sheets.',
    });
  },

  // ---- a question: a line alongside a plane (no answer in the title or description) ----
  'vector-distances-alongside': () => {
    const { plane, line, P } = SHAPES.alongside;
    const st = scene('vector-distances-alongside', { axes: { x: 5, y: 3, z: 5 }, maxUnit: 100 });
    patch(st, 'plane', plane);
    lineArrow(st, { name: 'l', line, from: -0.5, to: 3, text: 'l', at: 0.9 });
    mark(st, { name: 'P', at: P, text: 'P' });
    return finish(st, {
      title: 'A flat plane and a straight line l, with a point P marked on the line',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A flat four-sided patch of a plane is drawn, and a straight line l with an arrow showing its direction, and a point P marked on l. The equations of the plane and of the line are in the question. A drawing of space is not to scale along the x-axis and cannot show a distance, so the distance has to be worked out from the equations.',
    });
  },

  // ---- lesson 4: the shortest distance between two skew lines ----
  'vector-distances-skew': () => {
    const { first, second, A, B } = SHAPES.skew;
    const st = scene('vector-distances-skew', { axes: { x: 3, y: 3, z: 5 }, maxUnit: 100 });
    lineArrow(st, { name: 'l1', line: first, from: -1, to: 3, text: 'l_1', at: 0.2 });
    lineArrow(st, { name: 'l2', line: second, from: -1, to: 2, text: 'l_2', at: 0.15 });
    guide(st, { name: 'shortest', from: A, vec: between(A, B) });
    mark(st, { name: 'A', at: A, text: 'A' });
    mark(st, { name: 'B', at: B, text: 'B' });
    return finish(st, {
      title: 'Two skew lines l1 and l2, and the shortest distance between them',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two straight lines are drawn, each with an arrow. l 1 is r = (1, 0, 2) + s times (0, -1, 1) and l 2 is r = (0, 2, 5) + t times (2, -1, 0). They are not parallel and they never meet, so they are skew. A dashed segment joins the point A of l 1, at (1, -1, 3), to the point B of l 2, at (2, 1, 5). It is the shortest way between the two lines: it meets both at a right angle. The picture is not to scale along the x-axis, so the right angles do not look like right angles.',
    });
  },

  // ---- lesson 4: the vector from one line to the other, and its part along n ----
  'vector-distances-skew-component': () => {
    const { first, second, A, B } = SHAPES.skew;
    const [a, b] = [first.point, second.point];
    const n = between(A, B); // the shortest segment is the part of b - a along n
    const corner = along(a, n, 1);
    const graph = plane({ xmin: -1.6, xmax: 2.6, ymin: -0.95, ymax: 3.95, width: 540, height: 630, left: 0, right: 0, top: 0, bottom: 0, axes: false, grid: false, ticks: false });
    const list = (point) => point.map((entry) => Math.round(entry * 1e6) / 1e6 + 0).join(',');
    const segment = (cls, name, from, to, hasHead = false) => {
      const [[x1, y1], [x2, y2]] = [from, to].map((point) => { const [x, y] = turnedView(point); return [graph.X(x), graph.Y(y)]; });
      const length = Math.hypot(x2 - x1, y2 - y1);
      const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
      const stop = hasHead ? 18 : 0;
      const head = hasHead ? `<polygon class="arrowhead" points="${two(x2)},${two(y2)} ${two(x2 - 20 * ux - 8 * uy)},${two(y2 - 20 * uy + 8 * ux)} ${two(x2 - 20 * ux + 8 * uy)},${two(y2 - 20 * uy - 8 * ux)}"/>` : '';
      graph.raw(`<g data-segment="${name}" data-from="${list(from)}" data-to="${list(to)}"><line class="${cls}" x1="${two(x1)}" y1="${two(y1)}" x2="${two(x2 - stop * ux)}" y2="${two(y2 - stop * uy)}"/>${head}</g>`);
    };
    segment('curve', 'l1', along(a, first.direction, -1.1), along(a, first.direction, 1.7));
    segment('curve', 'l2', along(b, second.direction, -0.3), along(b, second.direction, 1.35));
    segment('guide', 'shortest', A, B);
    segment('guide', 'across', corner, b);
    const unit = (vec) => vec.map((entry) => entry / Math.hypot(...vec));
    const [down, side] = [unit(between(corner, a)), unit(between(corner, b))];
    const square = [along(corner, down, 0.25), along(along(corner, down, 0.25), side, 0.25), along(corner, side, 0.25)].map((point) => { const [x, y] = turnedView(point); return `${two(graph.X(x))} ${two(graph.Y(y))}`; });
    graph.raw(`<path class="line" fill="none" d="M${square.join(' L')}"/>`);
    segment('curve-b', 'n', a, corner, true);
    segment('curve-c', 'b-a', a, b, true);
    for (const point of [a, b, A, B]) graph.point(...turnedView(point));
    graph.text(-0.16, 1.5, 'n', { anchor: 'end' });
    graph.text(0.97, 1.75, 'b - a', { anchor: 'start' });
    graph.text(-0.12, -0.34, `(${a.join(', ')})`, { anchor: 'end' });
    graph.text(1.58, 2.98, `(${b.join(', ')})`, { anchor: 'start' });
    graph.text(-0.92, 0.12, 'A', { anchor: 'end' });
    graph.text(-0.74, 3.42, 'B');
    graph.text(0.95, -0.5, 'l_1', { anchor: 'start' });
    graph.text(2.2, 3.5, 'l_2', { anchor: 'start' });
    return graph.svg({
      id: 'vector-distances-skew-component',
      title: 'The vector b - a from one skew line to the other, and its part along n, which is as long as the shortest segment AB',
      desc: 'The two skew lines of the picture before, seen from another side, so that n points straight up. The line l 1 is low in the picture and l 2 is high above it. A slanting dotted arrow b - a goes from the point (1, 0, 2) of l 1 to the point (0, 2, 5) of l 2. From (1, 0, 2) a dashed arrow n, (1, 2, 2), goes straight up. A thin dashed line joins its tip to (0, 2, 5), and a square mark shows the right angle at the tip, so the slanting arrow is the longest side of a right-angled triangle. To the left, the shortest segment from A on l 1 to B on l 2 is dashed too. It is parallel to n and has the same length.',
    });
  },

  // ---- lesson 5: the reflection of the same point in the same plane ----
  'vector-distances-reflection': () => {
    const { plane, P, foot } = SHAPES.pointPlane;
    const image = along(foot, between(P, foot), 1);
    const st = scene('vector-distances-reflection', { axes: { x: 3, y: 3, z: 3 }, maxUnit: 105, maxH: 560 });
    // A long narrow strip of the plane, so that P is drawn above it and its image below. The far half of the line goes behind the strip.
    const strip = { ...plane, inPlane: [r(1, -2, 0), r(1, 0, -1)], reach: [0.8, 0.25] };
    guide(st, { name: 'beyond', from: foot, vec: between(foot, image) });
    shadeFace(st, { name: 'plane', corners: patchCorners(strip) });
    patch(st, 'plane', strip);
    guide(st, { name: 'to-foot', from: P, vec: between(P, foot) });
    equalMarks(st, { name: 'PF', from: P, to: foot });
    equalMarks(st, { name: 'FP', from: foot, to: image, at: 0.7 });
    mark(st, { name: 'P', at: P, text: 'P' });
    mark(st, { name: 'F', at: foot, text: 'F' });
    mark(st, { name: 'image', at: image, text: "P'" });
    return finish(st, {
      title: 'A point P, the foot F of its perpendicular to a plane, and the reflection P prime the same distance beyond',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A long shaded strip of the plane 2x + y + 2z = 5 is drawn. A dashed line starts at P, (3, 2, 3), meets the plane at F, (1, 1, 1), and goes on behind the strip in the same direction to P prime, (-1, 0, -1), on the other side. Two short strokes across PF and two across F P prime show that the two lengths are equal. The picture is not to scale along the x-axis, so the line does not look perpendicular to the plane.',
    });
  },
};
