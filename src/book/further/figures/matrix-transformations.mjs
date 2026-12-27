// Figures for the Matrices as transformations page (src/pages/courses/further-pure/matrix-transformations.html).
// Each is drawn from the 2 by 2 matrix it shows, so a picture cannot disagree with the working. The figures that go with a
// question have a title and description that do not give the answer.
import { plane } from '../../alevel/figure-lib.mjs';
import { transform } from '../figure-lib.mjs';
import { scene, arrow, guide, mark, finish as finishScene, r } from '../../alevel/figures/vectors-3d.mjs';
import { shadeFace, axisInFace, turn, circlePoint } from '../space-lib.mjs';

const PRIME = '′';

// ---- the two pictures behind the rotation matrix (lesson 3) ----
/** A quarter turn anticlockwise, the matrix the first picture draws. */
export const QUARTER_TURN = Object.freeze([[0, -1], [1, 0]]);
/** The sample point (x, y) of the first picture. Its labels stay letters. */
export const SAMPLE_POINT = Object.freeze([4, 2]);
/** The angle of the second picture, in degrees, as in the text above it. */
export const UNIT_CIRCLE_ANGLE_DEG = 30;

/** Lesson 7: the three steps along the axes, the angle drawn, and the point of the first worked example with its image in the plane z = 0. */
const [I, J, K] = [r(1, 0, 0), r(0, 1, 0), r(0, 0, 1)];
const ORIGIN = r(0, 0, 0);
export const SPACE_ANGLE_DEG = 40;
export const REFLECTED_POINT = Object.freeze([2, -1, 4]);
export const inPlaneZ0 = ([x, y, z]) => [x, y, -z];

/** Lesson 2: the reflection in the line y = -x. */
export const REFLECT_IN_Y_IS_MINUS_X = Object.freeze([[0, -1], [-1, 0]]);

export const imageUnder = (matrix, [x, y]) => [matrix[0][0] * x + matrix[0][1] * y, matrix[1][0] * x + matrix[1][1] * y];
export const rotationMatrix = (degrees) => {
  const radians = (degrees * Math.PI) / 180;
  return [[Math.cos(radians), -Math.sin(radians)], [Math.sin(radians), Math.cos(radians)]];
};

const fmt = (value) => (Math.round(value * 100) / 100).toString();
const WIDTH = 600;
const MARGIN = Object.freeze({ left: 40, right: 40, top: 50, bottom: 40 });

/** A plane with axes but no grid or ticks, at the same number of pixels per unit along x and y. */
function equalPlane([xmin, xmax], [ymin, ymax]) {
  const unit = (WIDTH - MARGIN.left - MARGIN.right) / (xmax - xmin);
  const height = Math.round((ymax - ymin) * unit + MARGIN.top + MARGIN.bottom);
  return plane({ xmin, xmax, ymin, ymax, width: WIDTH, height, ...MARGIN, grid: false, ticks: false });
}

/** An arrow from the origin: a solid line for an image, a dashed one for a starting vector. */
function arrowFromOrigin(graph, [x, y], { isImage, data }) {
  const startX = graph.X(0);
  const startY = graph.Y(0);
  const tipX = graph.X(x);
  const tipY = graph.Y(y);
  const length = Math.hypot(tipX - startX, tipY - startY);
  const unitX = (tipX - startX) / length;
  const unitY = (tipY - startY) / length;
  const baseX = tipX - 20 * unitX;
  const baseY = tipY - 20 * unitY;
  const head = isImage ? 'style="fill:var(--strand,var(--navy))"' : 'class="arrowhead"';
  graph.raw(`<g ${data}><line class="${isImage ? 'curve' : 'curve-b'}" x1="${fmt(startX)}" y1="${fmt(startY)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/>`
    + `<polygon ${head} points="${fmt(tipX)},${fmt(tipY)} ${fmt(baseX - 8 * unitY)},${fmt(baseY + 8 * unitX)} ${fmt(baseX + 8 * unitY)},${fmt(baseY - 8 * unitX)}"/></g>`);
}

const rightAngleMark = (graph, [x, y], [ux, uy], [vx, vy], size = 0.4) => graph.raw(`<path class="guide" style="stroke-dasharray:none" d="M${fmt(graph.X(x + ux * size))} ${fmt(graph.Y(y + uy * size))} L${fmt(graph.X(x + (ux + vx) * size))} ${fmt(graph.Y(y + (uy + vy) * size))} L${fmt(graph.X(x + vx * size))} ${fmt(graph.Y(y + vy * size))}"/>`);

const arcAt = (graph, radius, fromDeg, toDeg, cls) => graph.parametric(
  (t) => radius * Math.cos(t),
  (t) => radius * Math.sin(t),
  (fromDeg * Math.PI) / 180,
  (toDeg * Math.PI) / 180,
  { cls },
);

// ---- one transformation after another (lesson 5) ----
/** The reflection in the x-axis, X on the page. The rotation R is QUARTER_TURN. */
export const REFLECT_IN_X_AXIS = Object.freeze([[1, 0], [0, -1]]);
/** The triangle both orders start from. It has three different sides, so a reflected copy cannot be taken for a turned one. */
export const CARRIED_TRIANGLE = Object.freeze([[3, 1.5], [6, 1.5], [6, 3.5]]);
/** The matrix that does `first` and then `second`. */
export const doneInOrder = (first, second) => second.map((row) => [0, 1].map((column) => row[0] * first[0][column] + row[1] * first[1][column]));

const middleOf = (corners) => [0, 1].map((axis) => corners.reduce((total, corner) => total + corner[axis], 0) / corners.length);

/** A curved or straight numbered arrow, from the samples of its path in graph units. Its head ends on the last sample. */
function pathArrow(graph, samples, name) {
  const pixels = samples.map(([x, y]) => [graph.X(x), graph.Y(y)]);
  const tip = pixels.at(-1);
  const last = pixels.findLastIndex(([x, y]) => Math.hypot(tip[0] - x, tip[1] - y) >= 18);
  const [backX, backY] = pixels[last];
  const length = Math.hypot(tip[0] - backX, tip[1] - backY);
  const [unitX, unitY] = [(tip[0] - backX) / length, (tip[1] - backY) / length];
  graph.raw(`<g data-step="${name}"><path class="line" d="${pixels.slice(0, last + 1).map(([x, y], index) => `${index ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`).join(' ')}"/>`
    + `<polygon class="arrowhead" points="${fmt(tip[0])},${fmt(tip[1])} ${fmt(backX - 8 * unitY)},${fmt(backY + 8 * unitX)} ${fmt(backX + 8 * unitY)},${fmt(backY - 8 * unitX)}"/></g>`);
}

/**
 * The triangle T carried through two steps: T, then T_1 (dashed), then T_2 (shaded). `steps` gives each matrix with its name in words.
 * A reflection in the x-axis is shown by a straight arrow, and a quarter turn by an arc about the origin.
 */
function twoStepFigure({ id, steps, yRange, mirrorSlope, places, title, desc }) {
  const [first, second] = steps;
  const both = doneInOrder(first.matrix, second.matrix);
  const middle = CARRIED_TRIANGLE.map((corner) => imageUnder(first.matrix, corner));
  const final = CARRIED_TRIANGLE.map((corner) => imageUnder(both, corner));
  const xRange = [-5.2, 7.2];
  const width = 520;
  const margin = { left: 24, right: 44, top: 50, bottom: 108 };
  const unit = (width - margin.left - margin.right) / (xRange[1] - xRange[0]);
  const height = Math.round((yRange[1] - yRange[0]) * unit + margin.top + margin.bottom);
  const graph = plane({ xmin: xRange[0], xmax: xRange[1], ymin: yRange[0], ymax: yRange[1], width, height, ...margin, grid: false, ticks: false });
  const triangle = (corners, cls, name, isShaded) => {
    const points = corners.map(([x, y]) => `${fmt(graph.X(x))},${fmt(graph.Y(y))}`).join(' ');
    graph.raw(`${isShaded ? `<polygon class="shade" points="${points}"/>` : ''}<polygon class="${cls}" data-triangle="${name}" data-points="${corners.map(([x, y]) => `${x + 0},${y + 0}`).join(' ')}" points="${points}"/>`);
  };
  graph.raw(`<g data-matrix="${both.flat().map((entry) => entry + 0).join(',')}">`);
  const reach = places.mirrorReach;
  graph.raw(`<g data-mirror="${mirrorSlope}">`);
  graph.line(-reach[0], -reach[0] * mirrorSlope, reach[1], reach[1] * mirrorSlope, { cls: 'guide' });
  graph.raw('</g>');
  triangle(final, 'curve', 'T_2', true);
  triangle(middle, 'curve-b', 'T_1', false);
  triangle(CARRIED_TRIANGLE, 'line', 'T', false);
  graph.raw('</g>');
  let from = CARRIED_TRIANGLE;
  steps.forEach((step, index) => {
    const start = middleOf(from);
    const isTurn = step.matrix === QUARTER_TURN;
    const samples = Array.from({ length: 121 }, (_, sample) => {
      if (!isTurn) return [start[0], start[1] * (1 - sample / 60) * places.straight];
      const angle = Math.atan2(start[1], start[0]) + (Math.PI / 2) * (0.04 + 0.92 * (sample / 120));
      return [places.turnRadius * Math.cos(angle), places.turnRadius * Math.sin(angle)];
    });
    pathArrow(graph, samples, `${index + 1}`);
    from = from.map((corner) => imageUnder(step.matrix, corner));
  });
  for (const [text, [x, y]] of Object.entries(places.labels)) graph.text(x, y, text, { dy: 8 });
  steps.forEach((step, index) => graph.note(margin.left, height - 60 + 42 * index, `${index + 1}: ${step.words}`));
  return graph.svg({ id, title, desc });
}
const REFLECT_STEP = Object.freeze({ matrix: REFLECT_IN_X_AXIS, words: 'reflect in the x-axis' });
const TURN_STEP = Object.freeze({ matrix: QUARTER_TURN, words: 'quarter turn anticlockwise' });

export const FIGURES = {
  // ---- lesson 1: the columns of a matrix are the images of i and j (the worked example gives the numbers, so the description does too) ----
  'matrix-transformations-columns': () => {
    const picture = transform([[2, 1], [1, 2]], { x: [-1, 4], y: [-1, 4], basisLabels: [`i${PRIME}`, `j${PRIME}`], basisLabelAlong: [0.75, 0.75] });
    return picture.svg({
      id: 'matrix-transformations-columns',
      title: 'The unit square and its image under the matrix with rows 2, 1 and 1, 2',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image has corners at (0, 0), (2, 1), (3, 3) and (1, 2). Two arrows from the origin, labelled i prime and j prime, go to (2, 1) and (1, 2): the columns of the matrix.',
    });
  },

  // ---- questions: no answer in the title or description ----
  'matrix-transformations-find-matrix': () => {
    const picture = transform([[2, -1], [0, 1]], { x: [-2, 3], y: [-1, 3], basis: false });
    return picture.svg({
      id: 'matrix-transformations-find-matrix',
      title: 'The unit square and its image under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A dashed unit square sits against the axes, and a shaded four-sided shape is its image under the transformation.',
    });
  },

  // ---- lesson 2: a reflection in the line y = x ----
  'matrix-transformations-reflect': () => {
    const picture = transform([[0, 1], [1, 0]], { x: [-1, 4], y: [-1, 4], width: 480, square: false, basis: false });
    picture.mirrorLine(1, { at: [2.1, 3.5], gap: [-0.5, -0.04] });
    picture.shape([[1, 0], [3, 0], [3, 1]], { label: 'T', imageLabel: `T${PRIME}`, labelAt: [2.65, 0.37] });
    return picture.svg({
      id: 'matrix-transformations-reflect',
      title: 'A triangle T and its image T prime under the reflection in the line y = x',
      desc: 'Axes marked x and y with the same scale on both. A dashed line through the origin, y = x, is labelled mirror line. The triangle T has corners at (1, 0), (3, 0) and (3, 1), below the line. Its shaded image T prime has corners at (0, 1), (0, 3) and (1, 3), above the line.',
    });
  },

  // ---- lesson 2: where the reflection in y = -x sends i and j ----
  'matrix-transformations-reflect-swap-signs': () => {
    const graph = plane({ xmin: -1.75, xmax: 1.75, ymin: -1.6, ymax: 1.6, width: 540, height: 500, left: 40, right: 50, top: 46, bottom: 42.5, grid: false, ticks: false });
    const [i, j] = [[1, 0], [0, 1]];
    graph.raw(`<g data-matrix="${REFLECT_IN_Y_IS_MINUS_X.flat().join(',')}"><g data-mirror="-1">`);
    graph.straight(-1, 0, { cls: 'guide' });
    graph.raw('</g>');
    for (const [name, start] of [['i', i], ['j', j]]) {
      arrowFromOrigin(graph, start, { isImage: false, data: `data-start="${name}" data-tip="${start.join(',')}"` });
      arrowFromOrigin(graph, imageUnder(REFLECT_IN_Y_IS_MINUS_X, start), { isImage: true, data: `data-image="${name}" data-tip="${imageUnder(REFLECT_IN_Y_IS_MINUS_X, start).map((entry) => entry + 0).join(',')}"` });
    }
    graph.raw('</g>');
    const minus = '\u2212';
    graph.text(0.72, 0.13, 'i');
    graph.text(0.13, 0.62, 'j', { anchor: 'start' });
    graph.text(-0.17, -1.06, `i${PRIME} (0, ${minus}1)`, { anchor: 'end' });
    graph.text(-1.0, -0.36, `j${PRIME} (${minus}1, 0)`);
    graph.text(-0.66, 1.4, 'mirror line');
    return graph.svg({
      id: 'matrix-transformations-reflect-swap-signs',
      title: 'The vectors i and j and their images under the reflection in the line y = -x',
      desc: 'Axes marked x and y with the same scale on both. A dashed line y = -x goes down to the right through the origin and is labelled mirror line. A dashed arrow i goes from the origin to (1, 0), and its image is a solid arrow i prime straight down to (0, -1). A dashed arrow j goes from the origin up to (0, 1), and its image is a solid arrow j prime to the left, to (-1, 0).',
    });
  },

  'matrix-transformations-describe-a': () => {
    const picture = transform([[1, 0], [0, -1]], { x: [-4, 4], y: [-3, 3], square: false, basis: false });
    picture.shape([[1, 1], [3, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-describe-a',
      title: 'A triangle T and its image T prime under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A triangle labelled T and its shaded image labelled T prime, in different places.',
    });
  },

  // ---- lesson 3: a right-angled triangle and the same triangle after a quarter turn ----
  'matrix-transformations-quarter-turn': () => {
    const [x, y] = SAMPLE_POINT;
    const corners = [[0, 0], [x, 0], [x, y]];
    const images = corners.map((corner) => imageUnder(QUARTER_TURN, corner));
    const graph = equalPlane([-3.8, 6], [-0.9, 5.6]);
    const points = (list) => list.map(([px, py]) => `${fmt(graph.X(px))},${fmt(graph.Y(py))}`).join(' ');
    const pointsData = (list) => list.map(([px, py]) => `${px + 0},${py + 0}`).join(' ');
    graph.raw(`<g data-matrix="${QUARTER_TURN.flat().join(',')}">`);
    graph.raw(`<polygon class="shade" points="${points(images)}"/><polygon class="curve" data-points="${pointsData(images)}" points="${points(images)}"/>`);
    graph.raw(`<polygon class="curve-b" data-points="${pointsData(corners)}" points="${points(corners)}"/></g>`);
    rightAngleMark(graph, corners[1], [-1, 0], [0, 1]);
    rightAngleMark(graph, images[1], [0, -1], [-1, 0]);
    // the turn: the path of the corner (x, y), from just after it to just before its image
    const radius = Math.hypot(x, y);
    const startDeg = (Math.atan2(y, x) * 180) / Math.PI;
    arcAt(graph, radius, startDeg + 3, startDeg + 85, 'guide');
    const pathPoint = (degrees) => [graph.X(radius * Math.cos((degrees * Math.PI) / 180)), graph.Y(radius * Math.sin((degrees * Math.PI) / 180))];
    const [tip, back] = [pathPoint(startDeg + 87.5), pathPoint(startDeg + 83.5)];
    const along = [tip[0] - back[0], tip[1] - back[1]].map((entry) => entry / Math.hypot(tip[0] - back[0], tip[1] - back[1]));
    graph.raw(`<polygon class="arrowhead" points="${fmt(tip[0])},${fmt(tip[1])} ${fmt(tip[0] - 18 * along[0] - 8 * along[1])},${fmt(tip[1] - 18 * along[1] + 8 * along[0])} ${fmt(tip[0] - 18 * along[0] + 8 * along[1])},${fmt(tip[1] - 18 * along[1] - 8 * along[0])}"/>`);
    graph.text(2.5, 4.25, 'quarter turn', { anchor: 'start' });
    graph.text(-0.25, -0.55, 'O', { anchor: 'end' });
    graph.text(x / 2, -0.55, 'x');
    graph.text(x + 0.35, y / 2 - 0.1, 'y');
    graph.text(x + 0.15, y + 0.25, '(x, y)', { anchor: 'start' });
    graph.text(0.35, x * 0.72, 'x', { anchor: 'start' });
    graph.text(-y / 2, x - 0.65, 'y');
    graph.text(-y - 0.15, x - 0.15, '(-y, x)', { anchor: 'end' });
    return graph.svg({
      id: 'matrix-transformations-quarter-turn',
      title: 'A right-angled triangle, and the same triangle after a quarter turn anticlockwise about the origin',
      desc: 'Axes x and y with the same scale on both and no numbers. A dashed triangle has corners at the origin O, at a point along the positive x-axis and straight above that point, at (x, y). Its side along the axis is labelled x and its upright side is labelled y, with a right angle between them. A shaded triangle is the same one turned a quarter turn anticlockwise: its side labelled x lies up the y-axis, its side labelled y points left from the top, and its far corner is labelled (-y, x). A dashed curved arrow, labelled quarter turn, goes from the corner (x, y) round to the corner (-y, x).',
    });
  },

  // ---- lesson 3: where i and j go on the unit circle ----
  'matrix-transformations-unit-circle': () => {
    const theta = UNIT_CIRCLE_ANGLE_DEG;
    const matrix = rotationMatrix(theta);
    const i = [1, 0];
    const j = [0, 1];
    const iImage = imageUnder(matrix, i);
    const jImage = imageUnder(matrix, j);
    const graph = equalPlane([-2.45, 2.45], [-1.3, 1.45]);
    graph.raw(`<g data-matrix="${matrix.flat().map((entry) => +entry.toFixed(6)).join(',')}">`);
    arcAt(graph, 1, 0, 360, 'guide');
    arrowFromOrigin(graph, i, { isImage: false, data: 'data-vector="i"' });
    arrowFromOrigin(graph, j, { isImage: false, data: 'data-vector="j"' });
    arrowFromOrigin(graph, iImage, { isImage: true, data: `data-vector="i-image" data-z="${+iImage[0].toFixed(6)},${+iImage[1].toFixed(6)}"` });
    arrowFromOrigin(graph, jImage, { isImage: true, data: `data-vector="j-image" data-z="${+jImage[0].toFixed(6)},${+jImage[1].toFixed(6)}"` });
    graph.raw('</g>');
    arcAt(graph, 0.5, 0, theta, 'line');
    arcAt(graph, 0.5, 90, 90 + theta, 'line');
    const along = (radius, degrees) => [radius * Math.cos((degrees * Math.PI) / 180), radius * Math.sin((degrees * Math.PI) / 180)];
    graph.text(...along(0.69, 12), 'θ', { dy: 8 });
    graph.text(...along(0.75, 90 + theta / 2), 'θ', { dy: 8 });
    graph.text(1.1, -0.34, 'i', { anchor: 'start' });
    graph.text(0.08, 1.14, 'j', { anchor: 'start' });
    graph.text(iImage[0] + 0.1, iImage[1] + 0.08, '(cos θ, sin θ)', { anchor: 'start' });
    graph.text(jImage[0] - 0.1, jImage[1] + 0.12, '(-sin θ, cos θ)', { anchor: 'end' });
    return graph.svg({
      id: 'matrix-transformations-unit-circle',
      title: 'The unit circle with i and j and their images after a rotation through theta anticlockwise',
      desc: 'Axes x and y with the same scale on both, and a dashed circle of radius 1 about the origin. Dashed arrows i and j point along the positive x-axis and y-axis. A solid arrow 30 degrees above i ends at the point (cos theta, sin theta). Another solid arrow, 30 degrees round from j, ends at the point (-sin theta, cos theta). The angle theta is marked between each dashed arrow and its image, and the two solid arrows are at right angles.',
    });
  },

  // ---- lesson 3: a rotation of 90 degrees anticlockwise ----
  'matrix-transformations-rotate': () => {
    const picture = transform([[0, -1], [1, 0]], { x: [-4, 4], y: [-1, 4], square: false, basis: false });
    picture.shape([[1, 1], [3, 1], [3, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-rotate',
      title: 'A triangle T and its image T prime under the rotation through 90 degrees anticlockwise about the origin',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (1, 1), (3, 1) and (3, 2), to the right of the y-axis. Its shaded image T prime has corners at (-1, 1), (-1, 3) and (-2, 3), to the left of the y-axis.',
    });
  },

  'matrix-transformations-describe-b': () => {
    const picture = transform([[0, 1], [-1, 0]], { x: [-1, 5], y: [-5, 3], square: false, basis: false });
    picture.shape([[2, 1], [4, 1], [4, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-describe-b',
      title: 'A triangle T and its image T prime under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A triangle labelled T and its shaded image labelled T prime, in different places.',
    });
  },

  // ---- lesson 4: a stretch, and an enlargement ----
  'matrix-transformations-stretch': () => {
    const picture = transform([[3, 0], [0, 1]], { x: [-1, 4], y: [-1, 3], basisLabels: [`i${PRIME}`, ''] });
    return picture.svg({
      id: 'matrix-transformations-stretch',
      title: 'The unit square and its image under the stretch parallel to the x-axis with scale factor 3',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a rectangle with corners at (0, 0), (3, 0), (3, 1) and (0, 1). An arrow from the origin to (3, 0) shows where the point (1, 0) goes.',
    });
  },

  'matrix-transformations-enlarge': () => {
    const picture = transform([[2, 0], [0, 2]], { x: [-1, 5], y: [-1, 5], square: false, basis: false });
    picture.shape([[1, 1], [2, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-enlarge',
      title: 'A triangle T and its image T prime under the enlargement with centre the origin and scale factor 2',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (1, 1), (2, 1) and (1, 2). Its shaded image T prime has corners at (2, 2), (4, 2) and (2, 4), twice as far from the origin.',
    });
  },

  // ---- lesson 5: the same two steps in the two orders ----
  'matrix-transformations-reflect-then-rotate': () => twoStepFigure({
    id: 'matrix-transformations-reflect-then-rotate',
    steps: [REFLECT_STEP, TURN_STEP],
    yRange: [-4, 7.2],
    mirrorSlope: 1,
    places: { mirrorReach: [3.4, 6.8], turnRadius: 2.9, straight: 0.5, labels: { T: [6.7, 2.5], T_1: [6.8, -2.5], T_2: [2.5, 6.8], 1: [4.4, -0.75], 2: [0.7, 1.9], 'y = x': [5, 6.6], O: [0.5, -0.75] } },
    title: 'A triangle T reflected in the x-axis and then turned a quarter turn, which ends as its reflection in the line y = x',
    desc: 'Axes x and y with the same scale on both and no numbers. A solid triangle T is to the right of the y-axis, just above the x-axis. A straight arrow numbered 1 goes down from it to a dashed triangle T 1, its reflection in the x-axis. A curved arrow numbered 2 goes round the origin O, a quarter turn anticlockwise, from T 1 to a shaded triangle T 2, which is above the x-axis and beside the y-axis. A dashed line y = x runs between T and T 2, and each is the reflection of the other in it. The words below say: 1, reflect in the x-axis; 2, quarter turn anticlockwise.',
  }),

  'matrix-transformations-rotate-then-reflect': () => twoStepFigure({
    id: 'matrix-transformations-rotate-then-reflect',
    steps: [TURN_STEP, REFLECT_STEP],
    yRange: [-7, 7.2],
    mirrorSlope: -1,
    places: { mirrorReach: [5, 6], turnRadius: 2.9, straight: 0.62, labels: { T: [6.7, 2.5], T_1: [-2.5, 6.8], T_2: [-3.5, -4.2], 1: [2.3, 2.7], 2: [-3.4, 0.8], 'y = -x': [3.1, -5.7], O: [-0.5, -0.75] } },
    title: 'The same triangle T turned a quarter turn and then reflected in the x-axis, which ends as its reflection in the line y = -x',
    desc: 'Axes x and y with the same scale on both and no numbers. A solid triangle T is to the right of the y-axis, just above the x-axis, as before. A curved arrow numbered 1 goes round the origin O, a quarter turn anticlockwise, from T to a dashed triangle T 1, which is above the x-axis and to the left of the y-axis. A straight arrow numbered 2 goes down from T 1 to a shaded triangle T 2, its reflection in the x-axis. A dashed line y = -x runs between T and T 2, and each is the reflection of the other in it. The words below say: 1, quarter turn anticlockwise; 2, reflect in the x-axis.',
  }),

  // ---- lesson 7: rotations and a reflection in space ----
  'matrix-transformations-about-z': () => {
    const angle = (SPACE_ANGLE_DEG * Math.PI) / 180;
    const st = scene('matrix-transformations-about-z', { axes: { x: 1, y: 1, z: 1 }, maxUnit: 190, maxH: 520 });
    const turned = (from) => circlePoint({ centre: ORIGIN, u: I, v: J, radius: 1 }, from + angle);
    arrow(st, { name: 'i', from: ORIGIN, vec: I, text: 'i', t: 0.8, cls: 'curve-b' });
    arrow(st, { name: 'j', from: ORIGIN, vec: J, text: 'j', t: 0.75, cls: 'curve-b' });
    arrow(st, { name: 'k', from: ORIGIN, vec: K, text: 'k', t: 0.8 });
    arrow(st, { name: 'image-i', from: ORIGIN, vec: turned(0), text: "i'", t: 0.9 });
    arrow(st, { name: 'image-j', from: ORIGIN, vec: turned(Math.PI / 2), text: "j'", t: 0.9 });
    turn(st, { name: 'turn-i', centre: ORIGIN, u: I, v: J, radius: 0.62, from: 0, to: angle, text: '\u03b8', textRadius: 0.95, head: 14 });
    turn(st, { name: 'turn-j', centre: ORIGIN, u: I, v: J, radius: 0.7, from: Math.PI / 2, to: Math.PI / 2 + angle, text: '\u03b8', textRadius: 1.2, head: 14 });
    return finishScene(st, {
      title: 'A rotation about the z-axis: i turns towards j, j turns by the same angle, and k does not move',
      desc: 'Three axes meet at the origin. Dashed arrows i and j lie along the x and y axes, and a solid arrow k along the z-axis. Two solid arrows, i prime and j prime, are the images of i and j after a turn about the z-axis. A curved arrow labelled theta goes from i to i prime, on the way towards j. Another, also labelled theta, goes from j to j prime. The arrow k lies along the axis of the rotation and has no image drawn, because it does not move. The picture is not to scale along the x-axis, so the two angles do not look equal.',
    });
  },

  'matrix-transformations-axis-cycle': () => {
    const st = scene('matrix-transformations-axis-cycle', { axes: { x: 1, y: 1, z: 1 }, maxUnit: 190, maxH: 520 });
    for (const [name, vec] of [['i', I], ['j', J], ['k', K]]) arrow(st, { name, from: ORIGIN, vec, text: name, t: 0.4 });
    const quarter = { centre: ORIGIN, radius: 1, from: 0.12, to: Math.PI / 2 - 0.12, head: 20 };
    turn(st, { ...quarter, name: 'about-z', u: I, v: J, text: 'about z' });
    turn(st, { ...quarter, name: 'about-x', u: J, v: K, text: 'about x', cls: 'curve-b' });
    turn(st, { ...quarter, name: 'about-y', u: K, v: I, text: 'about y', cls: 'curve-c' });
    return finishScene(st, {
      title: 'The three positive turns, i towards j, j towards k and k towards i, making one loop',
      desc: 'Three axes meet at the origin, with arrows i, j and k along the x, y and z axes. A solid curved arrow labelled about z goes from the tip of i to the tip of j. A dashed curved arrow labelled about x goes from the tip of j to the tip of k. A dotted curved arrow labelled about y goes from the tip of k to the tip of i. The three together go once round, in the order x, y, z.',
    });
  },

  'matrix-transformations-reflect-z': () => {
    const image = inPlaneZ0(REFLECTED_POINT);
    const [x, y, z] = REFLECTED_POINT;
    const st = scene('matrix-transformations-reflect-z', { axes: { x: 5, y: 2, z: 4 }, maxH: 640 });
    const corners = [r(0, -2, 0), r(3, -2, 0), r(3, 2, 0), r(0, 2, 0)];
    // the lower half of the line comes first, so that the plane hides the stretch behind it
    guide(st, { name: 'below', from: r(x, y, 0), vec: r(0, 0, -z) });
    shadeFace(st, { name: 'z=0', corners });
    axisInFace(st, { name: 'x', end: r(3, 0, 0) });
    axisInFace(st, { name: 'y', end: r(0, 2, 0) });
    guide(st, { name: 'above', from: REFLECTED_POINT, vec: r(0, 0, -z) });
    mark(st, { name: 'P', at: REFLECTED_POINT, text: `(${x}, ${y}, ${z})` });
    mark(st, { name: 'foot', at: r(x, y, 0) });
    mark(st, { name: 'image', at: image, text: `(${image.join(', ')})` });
    return finishScene(st, {
      title: 'A point above the plane z = 0 and its image, the same distance below',
      desc: 'Three axes meet at the origin. A shaded four-sided patch, lying flat, is part of the plane z = 0, which contains the x-axis and the y-axis. The point (2, -1, 4) is above the plane. A dashed line goes straight down from it, through a dot in the plane, to its image (2, -1, -4), which is the same distance below.',
    });
  },
};
