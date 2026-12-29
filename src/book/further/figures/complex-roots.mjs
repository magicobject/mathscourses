// Figures for the nth roots and roots of unity topic page (src/pages/courses/further-pure/complex-roots.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer, but they do say where every
// marked point is, so a reader who cannot see the picture has what the question needs.
import { argand } from '../figure-lib.mjs';
import { argandWithEdgeNumbers, moveOriginName } from '../graph-marks.mjs';
import { plane, label } from '../../alevel/figure-lib.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

const SQRT3 = Math.sqrt(3);

/** Lesson 5: 1 + 2i is turned a quarter turn clockwise about 3. Complex numbers are [re, im]. */
export const ABOUT_A_POINT = { z: [1, 2], centre: [3, 0], multiplier: [0, -1] };
const minus = ([a, b], [c, d]) => [a - c, b - d];
const plus = ([a, b], [c, d]) => [a + c, b + d];
const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
/** The three steps: z - c, the turned arrow, and the turned arrow put back at c. */
export function stepsAboutAPoint({ z, centre, multiplier }) {
  const fromCentre = minus(z, centre);
  const turned = times(multiplier, fromCentre);
  return { fromCentre, turned, image: plus(centre, turned) };
}

/** Add drawing to a finished Argand diagram: a square corner at `corner` between the directions `first` and `second`, 22 pixels along each. */
function withRightAngle(diagram, svg, { corner, first, second }) {
  const along = ([re, im]) => { const length = Math.hypot(re, im); return [(22 * re) / length, (-22 * im) / length]; };
  const [x, y] = [diagram.X(corner[0]), diagram.Y(corner[1])];
  const [[ax, ay], [bx, by]] = [along(first), along(second)];
  const points = [[x + ax, y + ay], [x + ax + bx, y + ay + by], [x + bx, y + by]].map((point) => point.map((value) => value.toFixed(2)).join(','));
  return svg.replace(/<\/svg>$/, `<polyline class="line right-angle" data-corner="${corner.join(',')}" fill="none" points="${points.join(' ')}"/></svg>`);
}
/** The axes of the three pictures of the turn about a point. */
const TURN_AXES = { re: [-2.6, 5.4], im: [-1, 3] };
const turnAxesDescription = axesDescription(TURN_AXES.re, TURN_AXES.im);

const TURN = 2 * Math.PI;
/** The n roots of z^n = radius^n, as [re, im], anticlockwise from the positive real axis. */
const rootsOnCircle = (n, radius = 1) => Array.from({ length: n }, (_, k) => [radius * Math.cos((TURN * k) / n), radius * Math.sin((TURN * k) / n)]);
/** Lesson 2: the fifth roots of unity, and the corners of the path they make when they are drawn tip to tail (the first is the origin, and so is the last). */
export const FIFTH_ROOTS = Object.freeze(rootsOnCircle(5));
export const tipToTail = (steps) => steps.reduce((corners, step) => [...corners, plus(corners.at(-1), step)], [[0, 0]]);
/** Lesson 3: the solutions of (z - 2)^3 = 1 are the cube roots of unity moved by 2. */
export const MOVED_TRIANGLE = Object.freeze({ centre: [2, 0], start: rootsOnCircle(3) });
export const movedCorners = () => MOVED_TRIANGLE.start.map((corner) => plus(MOVED_TRIANGLE.centre, corner));
/** Lesson 3: the square with opposite corners 1 and 5 + 4i. */
export const SQUARE_CORNERS = Object.freeze({ first: [1, 0], opposite: [5, 4] });
export function squareFromCorners({ first, opposite }) {
  const centre = plus(first, opposite).map((value) => value / 2);
  const toCorner = minus(opposite, centre);
  const quarterTurns = [times([0, 1], toCorner), times([0, -1], toCorner)];
  return { centre, toCorner, quarterTurns, others: quarterTurns.map((arrow) => plus(centre, arrow)) };
}
/** Lesson 3: the polygon the triangle picture is drawn for. */
export const TRIANGLE_POLYGON = Object.freeze({ n: 6, radius: 2 });

/** Lines and words for a finished Argand diagram, in the numbers of the plane. */
const segment = (diagram, [a, b], [c, d], cls) => `<line class="${cls}" data-ends="${[a, b, c, d].map((value) => +value.toFixed(6)).join(',')}" x1="${diagram.X(a).toFixed(2)}" y1="${diagram.Y(b).toFixed(2)}" x2="${diagram.X(c).toFixed(2)}" y2="${diagram.Y(d).toFixed(2)}"/>`;
const closedShape = (diagram, corners, cls) => corners.map((corner, index) => segment(diagram, corner, corners[(index + 1) % corners.length], cls)).join('');
const words = (diagram, [re, im], text, { dx = 0, dy = 8, anchor = 'middle' } = {}) => `<text class="svg-t" x="${(diagram.X(re) + dx).toFixed(2)}" y="${(diagram.Y(im) + dy).toFixed(2)}" text-anchor="${anchor}">${label(text)}</text>`;
/** The arc of an angle at the point "corner", from the angle "from" to the angle "to" (radians, anticlockwise). */
const angleArc = (diagram, corner, radius, from, to) => {
  const at = (angle) => `${diagram.X(corner[0] + radius * Math.cos(angle)).toFixed(2)} ${diagram.Y(corner[1] + radius * Math.sin(angle)).toFixed(2)}`;
  const points = Array.from({ length: 25 }, (_, index) => at(from + ((to - from) * index) / 24));
  return `<path class="line angle-mark" data-angle="${(to - from).toFixed(6)}" fill="none" d="M${points.join(' L')}"/>`;
};
/** Put drawing behind the points and arrows of a finished Argand diagram, so a dot always sits on top of a line. */
const behind = (svg, markup) => svg.replace(/<g class="argand-/, (first) => `${markup}${first}`);
const inFront = (svg, markup) => svg.replace(/<\/svg>$/, `${markup}</svg>`);

export const FIGURES = {
  // ---- lesson 1: the three cube roots of 8 (the worked example gives the numbers, so the description does too) ----
  'complex-roots-cube-roots': () => {
    // only the axis numbers that nothing runs through are written: the circle passes 2 and -2 on both axes, and the picture stops short of 3 so that the circle is drawn large
    const diagram = argand({ re: [-2.6, 2.8], im: [-2.6, 2.6], hideTicks: { re: [-2, 2], im: [-2, 2] } });
    diagram.circle([0, 0], 2);
    const roots = [[2, 0], [-1, SQRT3], [-1, -SQRT3]];
    roots.forEach((root) => diagram.vector(...root));
    // each name stands just outside the circle, next to its arrow's tip, where no line runs
    diagram.text(...roots[0], 'z_0', { dx: 14, dy: -18, anchor: 'start' });
    diagram.text(...roots[1], 'z_1', { dx: -16, dy: -14, anchor: 'end' });
    diagram.text(...roots[2], 'z_2', { dx: -16, dy: 34, anchor: 'end' });
    // the radius, written just outside the circle where it crosses the positive real axis
    diagram.text(2, 0, '2', { dx: 12, dy: 40, anchor: 'start' });
    const svg = diagram.svg({
      id: 'complex-roots-cube-roots',
      title: 'The three cube roots of 8 drawn as arrows from the origin to points on a circle of radius 2',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 2 centred on the origin. Three arrows start at the origin. The arrow z0 goes along the positive real axis to the point 2. The arrow z1 goes to the point minus 1 plus root 3 i, one third of a turn anticlockwise from z0. The arrow z2 goes to the point minus 1 minus root 3 i, another third of a turn on. The number 2 is written where the circle crosses the positive real axis. The three points are the corners of an equilateral triangle.',
    });
    // the second arrow from the bottom passes through the O beside the origin, so this picture leaves it out
    return svg.replace(/<text[^>]*>O<\/text>/, '');
  },

  // ---- lesson 2: the fifth roots of unity, in conjugate pairs, and their sum ----
  'complex-roots-fifth-roots': () => {
    const diagram = argand({ re: [-1.35, 1.45], im: [-1.25, 1.25], step: 5 });
    diagram.circle([0, 0], 1);
    const names = [
      { label: '1', dx: 16, dy: -14 }, { label: '\u03c9', dx: 12, dy: -14 }, { label: '\u03c9^2', dx: -16, dy: -6, anchor: 'end' },
      { label: '\u03c9^3', dx: -16, dy: 26, anchor: 'end' }, { label: '\u03c9^4', dx: 14, dy: 34 },
    ];
    FIFTH_ROOTS.forEach((root, k) => diagram.point(...root, names[k]));
    const svg = diagram.svg({
      id: 'complex-roots-fifth-roots',
      title: 'The five fifth roots of unity, equally spaced round the unit circle',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 1 centred on the origin. Five dots on the circle are labelled, going anticlockwise, 1, omega, omega squared, omega cubed and omega to the power 4. The dot 1 is on the positive real axis. A dashed vertical line joins omega to omega to the power 4 straight below it, and another joins omega squared to omega cubed. Two thin lines go from the origin to 1 and to omega, and the angle between them is marked 2 pi over 5.',
    });
    const [one, omega, omega2, omega3, omega4] = FIFTH_ROOTS;
    const middle = Math.PI / 7;
    return inFront(behind(svg, segment(diagram, omega, omega4, 'curve-b') + segment(diagram, omega2, omega3, 'curve-b')
      + segment(diagram, [0, 0], one, 'line') + segment(diagram, [0, 0], omega, 'line') + angleArc(diagram, [0, 0], 0.36, 0, TURN / 5)),
    words(diagram, [0.36 * Math.cos(middle), 0.36 * Math.sin(middle)], '2\u03c0/5', { dx: 14, dy: 0, anchor: 'start' }));
  },
  'complex-roots-sum-zero': () => {
    const diagram = argand({ re: [-0.9, 1.9], im: [-0.45, 1.9], step: 5, width: 560 });
    const corners = tipToTail(FIFTH_ROOTS);
    FIFTH_ROOTS.forEach((root, k) => diagram.vector(...root, { from: corners[k] }));
    const svg = diagram.svg({
      id: 'complex-roots-sum-zero',
      title: 'The five fifth roots of unity as arrows drawn tip to tail, making a closed pentagon',
      desc: 'Axes marked Re and Im with the same scale on both. Five arrows of length 1 are drawn tip to tail. The first starts at the origin, goes along the positive real axis and is labelled 1. Each of the next four starts at the tip of the one before and points a fifth of a turn further round anticlockwise. They are labelled omega, omega squared, omega cubed and omega to the power 4. The last arrow ends at the origin, where the first one started, so the five arrows are the sides of a regular pentagon.',
    });
    const names = [['1', { dx: 0, dy: 40 }], ['\u03c9', { dx: 18, dy: 12, anchor: 'start' }], ['\u03c9^2', { dx: 14, dy: -14, anchor: 'start' }], ['\u03c9^3', { dx: -50, dy: 4, anchor: 'end' }], ['\u03c9^4', { dx: -18, dy: 14, anchor: 'end' }]];
    return inFront(svg, names.map(([name, place], k) => words(diagram, plus(corners[k], FIFTH_ROOTS[k].map((value) => value / 2)), name, place)).join(''));
  },

  // ---- lesson 3: one of the n triangles of a regular polygon, in letters (drawn for n = 6) ----
  'complex-roots-triangle': () => {
    const { n, radius } = TRIANGLE_POLYGON;
    const [halfWidth, bottom, top] = [2.12, -1.85, 2.4];
    const width = 540;
    const pixelsPerUnit = width / (2 * halfWidth);
    const height = Math.round((top - bottom) * pixelsPerUnit);
    const graph = plane({ xmin: -halfWidth, xmax: halfWidth, ymin: bottom, ymax: top, width, height, left: 0, right: 0, top: 0, bottom: 0, axes: false, grid: false, ticks: false });
    const corners = rootsOnCircle(n, radius);
    const [right, left] = [corners[1], corners[2]]; // the triangle whose side is at the top, so its dashed line goes straight up
    const middle = plus(right, left).map((value) => value / 2);
    const pixels = (points) => points.map(([x, y]) => `${graph.X(x).toFixed(2)},${graph.Y(y).toFixed(2)}`).join(' ');
    graph.raw(`<polygon class="shade" data-triangle="${[[0, 0], right, left].flat().map((value) => +value.toFixed(6)).join(',')}" points="${pixels([[0, 0], right, left])}"/>`);
    corners.forEach((corner, k) => graph.line(...corner, ...corners[(k + 1) % n], { cls: 'curve', clip: false }));
    corners.forEach((corner) => graph.line(0, 0, ...corner, { cls: corner === right || corner === left ? 'line' : 'guide-dot', clip: false }));
    graph.line(0, 0, ...middle, { cls: 'curve-b', clip: false });
    const mark = 0.14;
    graph.raw(`<polyline class="line" fill="none" points="${pixels([[middle[0] - mark, middle[1]], [middle[0] - mark, middle[1] - mark], [middle[0], middle[1] - mark]])}"/>`);
    graph.raw(angleArc(graph, [0, 0], 0.85, Math.PI / 2 - Math.PI / n, Math.PI / 2) + angleArc(graph, [0, 0], 0.78, Math.PI / 2, Math.PI / 2 + Math.PI / n) + angleArc(graph, [0, 0], 0.6, 0, TURN / n));
    graph.text(0.27, 1.03, '\u03c0/n', {});
    graph.text(-0.27, 1.03, '\u03c0/n', {});
    graph.text(0.68 * Math.cos(Math.PI / n), 0.68 * Math.sin(Math.PI / n), '2\u03c0/n', { anchor: 'start', dx: 12, dy: 8 });
    graph.text(0.72 * right[0], 0.72 * right[1], 'r', { anchor: 'start', dx: 20, dy: 14 });
    graph.text(0.72 * left[0], 0.72 * left[1], 'r', { anchor: 'end', dx: -20, dy: 14 });
    // half of the side, measured above it
    const y = graph.Y(middle[1]) - 22;
    const [from, to] = [graph.X(middle[0]), graph.X(right[0])];
    graph.raw(`<line class="line" data-half-side="${(right[0] - middle[0]).toFixed(6)}" x1="${(from + 12).toFixed(2)}" y1="${y.toFixed(2)}" x2="${(to - 12).toFixed(2)}" y2="${y.toFixed(2)}"/>`
      + [[from, 1], [to, -1]].map(([x, way]) => `<polygon class="arrowhead" points="${x.toFixed(2)},${y.toFixed(2)} ${(x + 14 * way).toFixed(2)},${(y - 6).toFixed(2)} ${(x + 14 * way).toFixed(2)},${(y + 6).toFixed(2)}"/>`).join(''));
    graph.note((from + to) / 2, y - 20, 'r sin(\u03c0/n)', { anchor: 'middle' });
    graph.raw(`<circle class="pt" cx="${graph.X(0).toFixed(2)}" cy="${graph.Y(0).toFixed(2)}" r="6"/>`);
    return graph.svg({
      id: 'complex-roots-triangle',
      title: 'A regular polygon cut into triangles with their tips at the centre, with one triangle shaded and cut in half',
      desc: 'A regular hexagon stands for a polygon with n sides. Lines from the centre to the corners cut it into equal triangles. The angle of one of them at the centre is marked 2 pi over n. The triangle at the top is shaded, and its two sides from the centre are labelled r. A dashed line goes from the centre to the middle of its outer side and meets that side at a right angle. It cuts the angle at the centre into two angles marked pi over n. Half of the outer side is measured and labelled r sin(pi/n).',
    });
  },

  // ---- lesson 3: the cube roots of unity moved 2 to the right (the worked example gives the numbers) ----
  'complex-roots-moved-centre': () => {
    const diagram = argand({ re: [-1.4, 3.7], im: [-1.3, 1.5], step: 5 });
    const moved = movedCorners();
    diagram.vector(...MOVED_TRIANGLE.centre, { from: MOVED_TRIANGLE.start[1], label: '+ 2', side: -1, offset: 20 });
    diagram.point(0, 0);
    diagram.point(...MOVED_TRIANGLE.centre, { label: '2', dx: -14, dy: -14, anchor: 'middle' });
    diagram.point(1, 0, { label: '1', dx: 8, dy: -14 });
    diagram.point(3, 0, { label: '3', dx: 8, dy: -14 });
    const svg = diagram.svg({
      id: 'complex-roots-moved-centre',
      title: 'Two equilateral triangles of the same size: a dashed one with its centre at the origin, and a solid one with its centre at 2',
      desc: 'Axes marked Re and Im with the same scale on both. The dashed triangle has its centre at the origin, 0, and one corner at 1 on the real axis. Its other corners are to the left, one above the axis and one below. The solid triangle is the same size and the same way up. Its centre is at 2 and one corner is at 3. A horizontal arrow labelled plus 2 goes from the upper left corner of the dashed triangle to the upper left corner of the solid one.',
    });
    return behind(svg, closedShape(diagram, MOVED_TRIANGLE.start, 'curve-b') + closedShape(diagram, moved, 'curve'));
  },

  // ---- lesson 3: a square from two opposite corners (the worked example gives the numbers) ----
  'complex-roots-square': () => {
    const { first, opposite } = SQUARE_CORNERS;
    const { centre, toCorner, quarterTurns, others } = squareFromCorners(SQUARE_CORNERS);
    const diagram = argand({ re: [-0.7, 6.1], im: [-0.9, 5], step: 10 });
    diagram.vector(...toCorner, { from: centre });
    for (const arrow of quarterTurns) diagram.vector(...arrow, { from: centre });
    diagram.point(...first, { label: '1', dx: 0, dy: 40, anchor: 'middle' });
    diagram.point(...others[1], { label: '5', dx: 0, dy: 40, anchor: 'middle' });
    diagram.point(...opposite, { label: '5 + 4i', dx: 0, dy: -18, anchor: 'middle' });
    diagram.point(...others[0], { label: '1 + 4i', dx: 0, dy: -18, anchor: 'middle' });
    diagram.point(...centre, { label: '3 + 2i', dx: -4, dy: 40, anchor: 'end' });
    const svg = diagram.svg({
      id: 'complex-roots-square',
      title: 'A square with opposite corners 1 and 5 + 4i, and three arrows from its centre to its corners',
      desc: 'Axes marked Re and Im with the same scale on both. A square has corners at 1 and 5 on the real axis, and at 5 + 4i and 1 + 4i above them. Its centre is marked at 3 + 2i. An arrow labelled 2 + 2i goes from the centre to the corner 5 + 4i. Two more arrows of the same length go from the centre to 1 + 4i and to 5. Square marks at the centre show that each of them is at a right angle to the first arrow.',
    });
    const drawn = inFront(behind(svg, closedShape(diagram, [first, others[1], opposite, others[0]], 'line')), words(diagram, plus(centre, [1.2, 1.2]), '2 + 2i', { dx: -22, dy: -4, anchor: 'end' }));
    return quarterTurns.reduce((picture, arrow) => withRightAngle(diagram, picture, { corner: centre, first: toCorner, second: arrow }), drawn);
  },

  // ---- lesson 3: the six sixth roots of 64 are the corners of a regular hexagon (the worked example gives the numbers) ----
  'complex-roots-hexagon': () => {
    const diagram = argand({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.vector(2, 0, { label: 'A', side: -1 });
    diagram.vector(1, SQRT3, { label: 'B', side: 1 });
    diagram.vector(-1, SQRT3);
    diagram.text(-1, SQRT3, 'C', { dx: -14, dy: -6, anchor: 'end' });
    diagram.vector(-2, 0, { label: 'D', side: 1 });
    diagram.vector(-1, -SQRT3, { label: 'E', side: 1 });
    diagram.vector(1, -SQRT3);
    diagram.text(1, -SQRT3, 'F', { dx: 16, dy: 26, anchor: 'start' });
    // the arrows to -1 - i root 3 and -2 run through the usual place of the origin's name
    return moveOriginName(diagram.svg({
      id: 'complex-roots-hexagon',
      title: 'The six sixth roots of 64 drawn as arrows from the origin to the corners of a regular hexagon',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 2 centred on the origin. Six arrows start at the origin and end on the circle, each a sixth of a turn anticlockwise from the one before. A is the point 2 on the positive real axis. B is the point 1 plus root 3 i. C is the point minus 1 plus root 3 i. D is the point minus 2. E is the point minus 1 minus root 3 i. F is the point 1 minus root 3 i. The six points are the corners of a regular hexagon.',
    }), { dx: -18, dy: -6 });
  },

  // ---- lesson 5: a quarter turn about the point 3, in three steps (the worked example gives the numbers) ----
  'complex-roots-about-point-1': () => {
    const { z, centre } = ABOUT_A_POINT;
    const { fromCentre } = stepsAboutAPoint(ABOUT_A_POINT);
    const diagram = argand(TURN_AXES);
    diagram.vector(...fromCentre, { from: centre, label: 'z - c', side: 1 });
    diagram.point(...centre, { label: 'c', dx: 12, dy: -14 });
    diagram.point(...z, { label: 'z', dx: -12, dy: -14, anchor: 'end' });
    return diagram.svg({
      id: 'complex-roots-about-point-1',
      title: 'Step 1: the arrow from the centre c to the point z',
      desc: `${turnAxesDescription} The dot c is on the real axis at 3, and the dot z is at 1 + 2i, up and to the left of c. An arrow labelled z - c goes from c to z: 2 to the left and 2 up.`,
    });
  },
  'complex-roots-about-point-2': () => {
    const { fromCentre, turned } = stepsAboutAPoint(ABOUT_A_POINT);
    const diagram = argand(TURN_AXES);
    diagram.vector(...fromCentre, { label: 'z - c', side: -1 });
    diagram.vector(...turned, { label: 'turned', side: 1 });
    const svg = diagram.svg({
      id: 'complex-roots-about-point-2',
      title: 'Step 2: the same arrow moved to start at the origin, and turned through a right angle clockwise',
      desc: `${turnAxesDescription} Two arrows of the same length start at the origin. The first, labelled z - c, goes to -2 + 2i, up and to the left. The second, labelled turned, goes to 2 + 2i, up and to the right. A square mark at the origin shows that the angle between them is a right angle.`,
    });
    return withRightAngle(diagram, svg, { corner: [0, 0], first: fromCentre, second: turned });
  },
  'complex-roots-about-point-3': () => {
    const { z, centre } = ABOUT_A_POINT;
    const { fromCentre, turned, image } = stepsAboutAPoint(ABOUT_A_POINT);
    const diagram = argand(TURN_AXES);
    diagram.vector(...turned, { from: centre, label: 'turned', side: 1 });
    diagram.point(...centre, { label: 'c', dx: 0, dy: 60, anchor: 'middle' });
    diagram.point(...z, { label: 'z', dx: -12, dy: -14, anchor: 'end' });
    diagram.point(...image, { label: 'z\u2032', dx: 12, dy: -14 });
    const svg = diagram.svg({
      id: 'complex-roots-about-point-3',
      title: 'Step 3: the turned arrow put back at the centre c, ending at the image z prime',
      desc: `${turnAxesDescription} The dot c is at 3 on the real axis. A dashed line joins c to the dot z at 1 + 2i. The turned arrow starts at c and ends at the dot z prime, at 5 + 2i, up and to the right of c. A square mark at c shows that the angle between the dashed line and the arrow is a right angle.`,
    });
    const [from, to] = [centre, z].map(([re, im]) => [diagram.X(re), diagram.Y(im)]);
    const dashed = svg.replace(/<g class="argand-vector"/, `<line class="curve-b" x1="${from[0].toFixed(2)}" y1="${from[1].toFixed(2)}" x2="${to[0].toFixed(2)}" y2="${to[1].toFixed(2)}"/><g class="argand-vector"`);
    return withRightAngle(diagram, dashed, { corner: centre, first: fromCentre, second: turned });
  },

  // ---- questions: no answers in the title or description ----
  'complex-roots-find-vertex': () => {
    const diagram = argandWithEdgeNumbers({ re: [-5, 5], im: [-5, 5] });
    diagram.circle([0, 0], 4);
    diagram.point(0, 4, { label: 'P', dx: 12 });
    return diagram.svg({
      id: 'complex-roots-find-vertex',
      title: 'An Argand diagram with a circle centred on the origin and one point P on it',
      desc: `${axesDescription([-5, 5], [-5, 5])} A circle of radius 4 is centred on the origin. One point on the circle is marked and labelled P, at 4i, where the circle crosses the positive imaginary axis.`,
    });
  },

  'complex-roots-choose-vertex': () => {
    const diagram = argandWithEdgeNumbers({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.point(1, SQRT3, { label: 'A' });
    diagram.point(SQRT3, 1, { label: 'B', dx: 24, dy: 8 });
    diagram.point(0, 2, { label: 'C', dx: -12, anchor: 'end' });
    diagram.point(-SQRT3, 1, { label: 'D', dx: -12, anchor: 'end' });
    return diagram.svg({
      id: 'complex-roots-choose-vertex',
      title: 'An Argand diagram with a circle centred on the origin and four points on it labelled A, B, C and D',
      desc: `${axesDescription([-3, 3], [-3, 3])} A circle of radius 2 is centred on the origin. Four points on the circle are marked, all in the upper half of the plane. A is at the point (1, root 3). B is at (root 3, 1). C is at (0, 2). D is at (minus root 3, 1).`,
    });
  },
};
