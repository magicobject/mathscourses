// Figures for the nth roots and roots of unity topic page (src/pages/courses/further-pure/complex-roots.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer, but they do say where every
// marked point is, so a reader who cannot see the picture has what the question needs.
import { argand } from '../figure-lib.mjs';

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

export const FIGURES = {
  // ---- lesson 1: the three cube roots of 8 (the worked example gives the numbers, so the description does too) ----
  'complex-roots-cube-roots': () => {
    const diagram = argand({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.vector(2, 0, { label: 'z0', side: -1 });
    diagram.vector(-1, SQRT3, { label: 'z1', side: 1 });
    diagram.vector(-1, -SQRT3, { label: 'z2', side: 1 });
    return diagram.svg({
      id: 'complex-roots-cube-roots',
      title: 'The three cube roots of 8 drawn as arrows from the origin to points on a circle of radius 2',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 2 centred on the origin. Three arrows start at the origin. The arrow z0 goes along the positive real axis to the point 2. The arrow z1 goes to the point minus 1 plus root 3 i, one third of a turn anticlockwise from z0. The arrow z2 goes to the point minus 1 minus root 3 i, another third of a turn on. The three points are the corners of an equilateral triangle.',
    });
  },

  // ---- lesson 3: the six sixth roots of 64 are the corners of a regular hexagon (the worked example gives the numbers) ----
  'complex-roots-hexagon': () => {
    const diagram = argand({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.vector(2, 0, { label: 'A', side: -1 });
    diagram.vector(1, SQRT3, { label: 'B', side: 1 });
    diagram.vector(-1, SQRT3, { label: 'C', side: 1 });
    diagram.vector(-2, 0, { label: 'D', side: 1 });
    diagram.vector(-1, -SQRT3, { label: 'E', side: 1 });
    diagram.vector(1, -SQRT3, { label: 'F', side: 1 });
    return diagram.svg({
      id: 'complex-roots-hexagon',
      title: 'The six sixth roots of 64 drawn as arrows from the origin to the corners of a regular hexagon',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 2 centred on the origin. Six arrows start at the origin and end on the circle, each a sixth of a turn anticlockwise from the one before. A is the point 2 on the positive real axis. B is the point 1 plus root 3 i. C is the point minus 1 plus root 3 i. D is the point minus 2. E is the point minus 1 minus root 3 i. F is the point 1 minus root 3 i. The six points are the corners of a regular hexagon.',
    });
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
    const diagram = argand({ re: [-5, 5], im: [-5, 5] });
    diagram.circle([0, 0], 4);
    diagram.point(0, 4, { label: 'P', dx: 12 });
    return diagram.svg({
      id: 'complex-roots-find-vertex',
      title: 'An Argand diagram with a circle centred on the origin and one point P on it',
      desc: `${axesDescription([-5, 5], [-5, 5])} A circle of radius 4 is centred on the origin. One point on the circle is marked and labelled P, at 4i, where the circle crosses the positive imaginary axis.`,
    });
  },

  'complex-roots-choose-vertex': () => {
    const diagram = argand({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.point(1, SQRT3, { label: 'A' });
    diagram.point(SQRT3, 1, { label: 'B', dy: 26 });
    diagram.point(0, 2, { label: 'C', dx: -12, anchor: 'end' });
    diagram.point(-SQRT3, 1, { label: 'D', dx: -12, anchor: 'end' });
    return diagram.svg({
      id: 'complex-roots-choose-vertex',
      title: 'An Argand diagram with a circle centred on the origin and four points on it labelled A, B, C and D',
      desc: `${axesDescription([-3, 3], [-3, 3])} A circle of radius 2 is centred on the origin. Four points on the circle are marked, all in the upper half of the plane. A is at the point (1, root 3). B is at (root 3, 1). C is at (0, 2). D is at (minus root 3, 1).`,
    });
  },
};
