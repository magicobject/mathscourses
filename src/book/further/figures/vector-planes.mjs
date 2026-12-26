// Figures for the Further Pure "Planes" page (src/pages/courses/further-pure/vector-planes.html).
//
// Every picture is a static drawing of space made with the A-level course's rule (src/book/alevel/figures/vectors-3d.mjs): the
// y-axis points to the right, the z-axis up, and the x-axis comes towards you, drawn down and to the left. A plane is drawn FROM
// its equation as a four-sided patch: patch() takes a point of the plane and two directions that lie in it, and draws the outline
// of the parallelogram. Each edge carries data-from and data-to, which test-unit/further-vector-planes.test.mjs reads back and
// checks against the equation of the plane (every corner must satisfy n . r = k). A line is drawn as an arrow from its equation.
// No script and no request: plain inline SVG.
//
// A drawing of space is not to scale along the x-axis and right angles do not look like right angles, so a normal vector does not
// look perpendicular to its plane. The figures that ask a question say that the picture cannot decide it.
import { scene, arrow, guide, edge, mark, finish, r, project } from '../../alevel/figures/vectors-3d.mjs';
import { plane as flatPlane } from '../../alevel/figure-lib.mjs';
import { shadeFace, faintLines, words } from '../space-lib.mjs';

/** The planes each picture shows, written once: n . r = k, a point of the plane, and two directions that lie in it. */
export const PLANES = {
  normal: { normal: r(1, 2, 2), k: 8, point: r(2, 1, 2), inPlane: [r(0, 1, -1), r(2, -1, 0)], reach: [1.2, 0.8], other: r(2, -1, 0) },
  meet: {
    plane: { normal: r(2, 1, -1), k: 2, point: r(3, 0, 4), inPlane: [r(0, 1, 1), r(1, -2, 0)], reach: [1.2, 1] },
    line: { point: r(1, 2, 0), direction: r(1, -1, 2) },
    meetsAt: r(3, 0, 4),
  },
  // lesson 3: the two worked examples with d . n = 0, the same line and two planes with the same normal. The line lies in the second.
  apart: {
    plane: { normal: r(2, -1, 3), k: 9, inPlane: [r(1, 2, 0), r(3, 0, -2)], reach: [1.2, 0.34], shift: [0.3, -0.21] },
    line: { point: r(1, 0, 1), direction: r(1, 2, 0) },
  },
  within: {
    plane: { normal: r(2, -1, 3), k: 5, point: r(1, 0, 1), inPlane: [r(1, 2, 0), r(3, 0, -2)], reach: [1.1, 0.4] },
    line: { point: r(1, 0, 1), direction: r(1, 2, 0) },
  },
  angle: {
    plane: { normal: r(1, 2, 2), k: 6, point: r(2, 1, 1), inPlane: [r(0, 1, -1), r(2, -1, 0)], reach: [1, 1] },
    line: { point: r(2, 1, 1), direction: r(1, 0, 2) },
  },
  twoPlanes: {
    first: { normal: r(2, -2, 1), k: 4, point: r(1, 0, 2), inPlane: [r(1, 1, 0), r(0, 1, 2)], reach: [1.2, 0.6] },
    second: { normal: r(2, -2, -1), k: 0, point: r(1, 0, 2), inPlane: [r(1, 1, 0), r(0, 1, -2)], reach: [1.2, 0.6] },
  },
  which: {
    plane: { normal: r(1, -1, 2), k: 7, point: r(1, 0, 3), inPlane: [r(1, 1, 0), r(0, 2, 1)], reach: [1.5, 1] },
    line: { point: r(0, 1, 2), direction: r(1, 3, 1) },
  },
};

/** Lesson 2: the plane through three points. b and c go from A to B and from A to C. The grid lines are half a step apart. */
export const THREE_POINTS = { A: r(1, 0, 2), B: r(3, 1, 1), C: r(2, 2, 4), stepsFrom: -0.5, stepsTo: 1.5, gridStep: 0.5 };

const along = (point, direction, t) => point.map((entry, axis) => entry + t * direction[axis]);
const dot = (u, v) => u.reduce((total, entry, axis) => total + entry * v[axis], 0);
const minus = (u, v) => u.map((entry, axis) => entry - v[axis]);

/**
 * The right-angled triangle that shows the angle between a line and a plane: P where the line meets the plane, Q one step along
 * the line from P, and F, the foot of the perpendicular from Q to the plane (Q moved back along the normal). PF is the shadow.
 */
export function shadowTriangle({ plane, line }) {
  const meetsAt = plane.point;
  const onLine = along(meetsAt, line.direction, 1);
  const foot = along(onLine, plane.normal, -dot(line.direction, plane.normal) / dot(plane.normal, plane.normal));
  return { meetsAt, onLine, foot };
}

/** The point of the plane n . r = k straight above (or below) a point: the same x and y. */
export const straightAbove = ([x, y], { normal, k }) => [x, y, (k - normal[0] * x - normal[1] * y) / normal[2]];

/** The foot of the perpendicular from a point to the plane n . r = k. */
export const footOnPlane = (point, { normal, k }) => along(point, normal, (k - dot(point, normal)) / dot(normal, normal));

/** The four corners of a plane's patch: point +- reach[0] inPlane[0] +- reach[1] inPlane[1], in order round the outline. */
export function patchCorners({ point, inPlane, reach }) {
  const [first, second] = inPlane.map((direction, index) => direction.map((entry) => entry * reach[index]));
  const corner = (a, b) => point.map((entry, axis) => entry + a * first[axis] + b * second[axis]);
  return [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
}

/** Draw a plane as the outline of its patch. `name` names the four edges (name-1 to name-4). */
function patch(picture, name, plane) {
  const corners = patchCorners(plane);
  corners.forEach((from, index) => edge(picture, { name: `${name}-${index + 1}`, from, to: corners[(index + 1) % 4] }));
}

/** The part of the line r = point + t direction from t = from to t = to, as an arrow (so it also shows which way t increases). */
function lineArrow(picture, { name, line, from, to, text = '', at = 0.5 }) {
  const start = along(line.point, line.direction, from);
  const vec = line.direction.map((entry) => entry * (to - from));
  arrow(picture, { name, from: start, vec, text, cls: 'curve', t: at });
}

export const FIGURES = {
  // ---- lesson 1: a point, a normal and the plane they fix ----
  'vector-planes-normal': () => {
    const { normal, point, other } = PLANES.normal;
    const st = scene('vector-planes-normal', { axes: { x: 3, y: 4, z: 3 }, maxUnit: 110 });
    patch(st, 'plane', PLANES.normal);
    arrow(st, { name: 'a', from: r(0, 0, 0), vec: point, text: 'a', cls: 'curve-b' });
    arrow(st, { name: 'n', from: point, vec: normal, text: 'n', cls: 'curve-c', t: 0.8 });
    arrow(st, { name: 'in', from: point, vec: other.map((entry) => entry * 0.5), text: '', cls: 'curve' });
    mark(st, { name: 'A', at: point, text: 'A' });
    mark(st, { name: 'R', at: along(point, other, 0.5), text: 'R' });
    return finish(st, {
      title: 'A plane through the point A, with a normal vector n sticking out of it',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A dashed arrow a goes from O to the point A at (2, 1, 2). A flat four-sided patch of the plane x + 2y + 2z = 8 is drawn round A. A second arrow n starts at A and points away from the plane at a right angle to it, with components 1, 2 and 2. A short solid arrow lies in the plane from A to a second point R of the plane, at (3, 0.5, 2). The picture is not to scale along the x-axis, so the right angle does not look like a right angle.',
    });
  },

  // ---- lesson 2: every point of the plane is some steps along b and some along c ----
  'vector-planes-two-directions': () => {
    const { A, B, C, stepsFrom, stepsTo, gridStep } = THREE_POINTS;
    const [b, c] = [minus(B, A), minus(C, A)];
    const inPlane = (lambda, mu) => along(along(A, b, lambda), c, mu);
    const st = scene('vector-planes-two-directions', { axes: { x: 3, y: 3, z: 4 }, maxUnit: 110, maxH: 560 });
    shadeFace(st, { name: 'plane', corners: [inPlane(stepsFrom, stepsFrom), inPlane(stepsTo, stepsFrom), inPlane(stepsTo, stepsTo), inPlane(stepsFrom, stepsTo)] });
    const counts = Array.from({ length: Math.round((stepsTo - stepsFrom) / gridStep) + 1 }, (_, index) => stepsFrom + index * gridStep);
    faintLines(st, { name: 'along-c', lines: counts.map((lambda) => [inPlane(lambda, stepsFrom), inPlane(lambda, stepsTo)]) });
    faintLines(st, { name: 'along-b', lines: counts.map((mu) => [inPlane(stepsFrom, mu), inPlane(stepsTo, mu)]) });
    arrow(st, { name: 'b', from: A, vec: b, text: 'b' });
    arrow(st, { name: 'c', from: A, vec: c, text: 'c' });
    arrow(st, { name: 'c-from-B', from: B, vec: c, cls: 'curve-b' });
    arrow(st, { name: 'b-from-C', from: C, vec: b, cls: 'curve-b' });
    for (const [name, at] of [['A', A], ['B', B], ['C', C], ['R', inPlane(1, 1)]]) mark(st, { name, at, text: name });
    return finish(st, {
      title: 'A plane covered by a slanted grid, made by steps along two directions b and c from the point A',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A shaded patch of the plane through A(1, 0, 2), B(3, 1, 1) and C(2, 2, 4) is drawn. Two arrows start at A: b goes to B and c goes to C. Faint dotted lines in the patch, some parallel to b and some parallel to c, make a grid of four-sided shapes, with the lines half a step apart. A dashed arrow from B, the same as c, and a dashed arrow from C, the same as b, both end at the point R, which is one step along b and one step along c from A.',
    });
  },

  // ---- lesson 3: a line meeting a plane at a point ----
  'vector-planes-meet': () => {
    const st = scene('vector-planes-meet', { axes: { x: 4, y: 3, z: 5 }, maxUnit: 100 });
    patch(st, 'plane', PLANES.meet.plane);
    lineArrow(st, { name: 'l', line: PLANES.meet.line, from: -0.5, to: 2.5, text: 'l', at: 0.12 });
    mark(st, { name: 'P', at: PLANES.meet.meetsAt, text: 'P' });
    return finish(st, {
      title: 'A line that crosses a plane at the point P',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A flat four-sided patch of the plane 2x + y - z = 2 is drawn. A straight line l, r = (1, 2, 0) + t times (1, -1, 2), runs through the plane and crosses it at the point P at (3, 0, 4). The arrow shows the way t increases.',
    });
  },

  // ---- lesson 3: the two other cases, a line that misses the plane and a line that lies in it ----
  'vector-planes-apart': () => {
    const { plane, line } = PLANES.apart;
    const above = straightAbove(line.point, plane);
    const st = scene('vector-planes-apart', { axes: { x: 2, y: 3, z: 4 }, maxUnit: 120, maxH: 560 });
    // the patch is moved up along its second direction, so that the line shows below it and not across it
    const sheet = { ...plane, point: along(along(above, plane.inPlane[0], plane.shift[0]), plane.inPlane[1], plane.shift[1]) };
    shadeFace(st, { name: 'plane', corners: patchCorners(sheet) });
    patch(st, 'plane', sheet);
    lineArrow(st, { name: 'l', line, from: -1.4, to: 2.2 });
    words(st, { name: 'l', at: along(line.point, line.direction, -1.1), text: 'l', dy: 44 });
    // the line of the plane straight above l
    guide(st, { name: 'above', from: along(above, plane.inPlane[0], plane.shift[0] - plane.reach[0]), vec: plane.inPlane[0].map((entry) => entry * 2 * plane.reach[0]) });
    // Each upright goes from l to that line. The plane hides the part above its lower edge, so that part is dashed.
    const lowerEdge = patchCorners(sheet)[2];
    const [[pointX, pointY], [edgeX, edgeY], [acrossX, acrossY]] = [line.point, lowerEdge, plane.inPlane[0]].map(project);
    const seenHeight = edgeY + ((pointX - edgeX) * acrossY) / acrossX - pointY;
    for (const [name, t] of [['upright-1', 0], ['upright-2', 1]]) {
      const foot = along(line.point, line.direction, t);
      const seenTo = along(foot, [0, 0, 1], seenHeight);
      edge(st, { name, from: foot, to: seenTo });
      guide(st, { name: `${name}-hidden`, from: seenTo, vec: minus(straightAbove(foot, plane), seenTo) });
    }
    mark(st, { name: 'A', at: line.point, text: 'A' });
    mark(st, { name: 'B', at: above, text: 'B' });
    return finish(st, {
      title: 'A line l below a plane, always the same height below it, so that they never meet',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A flat shaded four-sided patch of the plane 2x - y + 3z = 9 is drawn. A straight line l, r = (1, 0, 1) + t times (1, 2, 0), runs below it. A dashed line on the patch, parallel to l, is straight above l. Two upright lines of the same height join l to the dashed line, like the rungs of a ladder. The first goes from the point A of l, at (1, 0, 1), up to the point B of the plane. The upper part of each upright is dashed, because it is behind the patch.',
    });
  },
  'vector-planes-within': () => {
    const { plane, line } = PLANES.within;
    const st = scene('vector-planes-within', { axes: { x: 2, y: 3, z: 3 }, maxUnit: 120, maxH: 560 });
    shadeFace(st, { name: 'plane', corners: patchCorners(plane) });
    patch(st, 'plane', plane);
    lineArrow(st, { name: 'l', line, from: -1.5, to: 2.2 });
    words(st, { name: 'l', at: along(line.point, line.direction, 1.9), text: 'l', dy: 48 });
    mark(st, { name: 'A', at: line.point, text: 'A' });
    return finish(st, {
      title: 'The same line l lying in a plane',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A flat shaded four-sided patch of the plane 2x - y + 3z = 5 is drawn. The straight line l, r = (1, 0, 1) + t times (1, 2, 0), runs through the middle of the patch, from one edge to the opposite edge and out beyond both. The point A of the line, at (1, 0, 1), is on the patch, and so is every other point of the line that is drawn over it.',
    });
  },

  // ---- lesson 4: the angle between a line and a plane ----
  'vector-planes-line-angle': () => {
    const { plane, line } = PLANES.angle;
    const st = scene('vector-planes-line-angle', { axes: { x: 4, y: 3, z: 3 }, maxUnit: 110 });
    patch(st, 'plane', plane);
    lineArrow(st, { name: 'l', line, from: -1.2, to: 1.4, text: 'l', at: 0.12 });
    arrow(st, { name: 'n', from: plane.point, vec: plane.normal, text: 'n', cls: 'curve-c', t: 0.85 });
    const { meetsAt, onLine, foot } = shadowTriangle(PLANES.angle);
    guide(st, { name: 'shadow', from: meetsAt, vec: minus(foot, meetsAt), text: '\u03b8', t: 0.3 });
    guide(st, { name: 'drop', from: onLine, vec: minus(foot, onLine), text: '\u03c6', t: 0.25 });
    mark(st, { name: 'P', at: meetsAt, text: 'P' });
    return finish(st, {
      title: 'A line crossing a plane at P, its shadow on the plane, and a normal to the plane at P',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A flat four-sided patch of the plane x + 2y + 2z = 6 is drawn. A straight line l, with direction (1, 0, 2), crosses the plane at the point P at (2, 1, 1). A second arrow n starts at P and points away from the plane at a right angle to it, with components 1, 2 and 2. A dashed line in the plane runs from P to a point below the line: it is the shadow of the line. A second dashed line drops from the line to the end of the shadow, parallel to the normal, so the line, the shadow and the drop make a triangle with a right angle where the drop meets the plane. The angle theta, between the line and its shadow, is marked at P, and the angle phi, between the line and the drop, is marked at the top of the drop. The picture is not to scale along the x-axis, so the right angle does not look like one.',
    });
  },

  // ---- lesson 4: two planes that meet in a line ----
  'vector-planes-two-planes': () => {
    const { first, second } = PLANES.twoPlanes;
    const st = scene('vector-planes-two-planes', { axes: { x: 3, y: 3, z: 4 }, maxUnit: 110 });
    patch(st, 'first', first);
    patch(st, 'second', second);
    arrow(st, { name: 'n1', from: first.point, vec: first.normal, text: 'n_1', cls: 'curve-c', t: 0.8 });
    arrow(st, { name: 'n2', from: second.point, vec: second.normal, text: 'n_2', cls: 'curve-b', t: 0.8 });
    mark(st, { name: 'C', at: first.point, text: 'C' });
    return finish(st, {
      title: 'Two planes that cross along a line, each with a normal vector',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two flat four-sided patches cut through each other along a straight line through the point C at (1, 0, 2), like the pages of a half-open book. The first is the plane 2x - 2y + z = 4 and the second is the plane 2x - 2y - z = 0. A normal arrow starts at C for each plane: n 1 for the first, with components 2, -2 and 1, and n 2 for the second, with components 2, -2 and -1. The picture is not to scale along the x-axis.',
    });
  },

  // ---- lesson 4: the same two planes seen along the line where they meet, drawn flat, so the angles are true ----
  'vector-planes-edge-on': () => {
    const [n1, n2] = [PLANES.twoPlanes.first.normal, PLANES.twoPlanes.second.normal];
    const theta = Math.acos(dot(n1, n2) / Math.sqrt(dot(n1, n1) * dot(n2, n2)));
    const [width, xs, ys] = [520, [-3.6, 4.4], [-1.9, 4.9]];
    const margin = { left: 20, right: 20, top: 20, bottom: 20 };
    const unit = (width - margin.left - margin.right) / (xs[1] - xs[0]);
    const graph = flatPlane({ xmin: xs[0], xmax: xs[1], ymin: ys[0], ymax: ys[1], width, height: Math.round((ys[1] - ys[0]) * unit + margin.top + margin.bottom), ...margin, grid: false, ticks: false, axes: false });
    const at = (length, angle) => [length * Math.cos(angle), length * Math.sin(angle)];
    // Each plane is a line through C, tilted by half of theta up or down, and its normal is a quarter turn on from it. The normals start
    // at points of the planes on the two sides of C, not at C itself, so that each square corner is clear of the other plane.
    const [startsAt, normalLength, squareSize] = [0.95, 4.4, 0.3];
    [['first', theta / 2, 'n_1', 'plane 1', 'curve-c', 1], ['second', -theta / 2, 'n_2', 'plane 2', 'curve-b', -1]].forEach(([name, tilt, normalName, planeName, cls, side]) => {
      graph.raw(`<g data-plane="${name}" data-angle="${tilt.toFixed(6)}">`);
      graph.line(...at(-3.3, tilt), ...at(3.3, tilt), { cls: 'curve' });
      graph.raw('</g>');
      const up = tilt + Math.PI / 2;
      const start = at(side * startsAt, tilt);
      const from = (length, angle, [x, y] = start) => { const [dx, dy] = at(length, angle); return [x + dx, y + dy]; };
      const [tipX, tipY] = from(normalLength, up);
      const [baseX, baseY] = from(normalLength - 0.32, up);
      const [px, py] = [graph.X(tipX) - graph.X(baseX), graph.Y(tipY) - graph.Y(baseY)].map((entry) => (entry * 8) / (0.32 * unit));
      const pair = (x, y) => `${x.toFixed(2)},${y.toFixed(2)}`;
      graph.raw(`<g data-normal="${name}" data-angle="${up.toFixed(6)}">`);
      graph.line(...start, baseX, baseY, { cls });
      graph.raw(`<polygon points="${pair(graph.X(tipX), graph.Y(tipY))} ${pair(graph.X(baseX) - py, graph.Y(baseY) + px)} ${pair(graph.X(baseX) + py, graph.Y(baseY) - px)}" style="fill:${cls === 'curve-c' ? 'var(--c-oops)' : 'var(--ink)'}"/></g>`);
      const outwards = from(side * squareSize, tilt);
      const corner = from(squareSize, up, outwards);
      graph.raw(`<g data-square="${name}">`);
      graph.line(...outwards, ...corner, { cls: 'line' });
      graph.line(...corner, ...from(squareSize, up), { cls: 'line' });
      graph.raw('</g>');
      graph.text(...from(normalLength + 0.45, up), normalName, { dy: 8 });
      graph.text(...at(2.6, tilt), planeName, { anchor: 'middle', dy: tilt > 0 ? -34 : 50 });
    });
    // the two normals cross straight above C
    const crossing = startsAt / Math.sin(theta / 2);
    const arc = (radius, centreY, from, to) => graph.parametric((t) => radius * Math.cos(t), (t) => centreY + radius * Math.sin(t), from, to, { cls: 'line' });
    arc(1.6, 0, -theta / 2, theta / 2);
    arc(0.85, crossing, Math.PI / 2 - theta / 2, Math.PI / 2 + theta / 2);
    graph.text(1.95, 0, '\u03b8', { dy: 8 });
    graph.text(0, crossing + 1.25, '\u03b8', { dy: 8 });
    graph.point(0, 0);
    graph.text(0, -0.75, 'C', { dy: 8 });
    return graph.svg({
      id: 'vector-planes-edge-on',
      title: 'The same two planes seen edge-on, so that each is a straight line through C, with the angle theta between them and between their normals',
      desc: 'Two straight lines, labelled plane 1 and plane 2, cross at the point C. They are the two planes, seen along the line where they meet. An arrow n 1 starts at a point of plane 1, to the right of C, and is at a right angle to it. An arrow n 2 starts at a point of plane 2, to the left of C, and is at a right angle to it. Each right angle has a square mark. The two arrows cross above C. The angle between the two lines, to the right of C, is marked theta. The angle between the two arrows, above the place where they cross, is also marked theta, and it is the same size.',
    });
  },

  // ---- a question: does the line meet the plane? (no answer in the title or description) ----
  'vector-planes-which': () => {
    const st = scene('vector-planes-which', { axes: { x: 3, y: 4, z: 4 }, maxUnit: 110 });
    patch(st, 'plane', PLANES.which.plane);
    lineArrow(st, { name: 'l', line: PLANES.which.line, from: -0.5, to: 1.6, text: 'l', at: 0.12 });
    return finish(st, {
      title: 'A straight line and a flat plane in three dimensions',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A flat four-sided patch of a plane is drawn, and a straight line l with an arrow showing the way its parameter increases. A drawing of space cannot show whether a line meets a plane, because the plane goes on for ever past the edges of the patch, so the equations are needed to decide.',
    });
  },
};
