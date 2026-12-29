// Figures for the Invariant points and lines page (src/pages/courses/further-pure/invariant-points-lines.html).
// Each is drawn from the 2 by 2 matrix it shows, so a picture cannot disagree with the working. The figure that goes with a
// question has a title and description that do not give the answer.
import { plane } from '../../alevel/figure-lib.mjs';
import { transform } from '../figure-lib.mjs';

const PRIME = '′';

/** The matrix of the worked examples of lessons 3 to 5. */
export const LINES_MATRIX = Object.freeze([Object.freeze([2, 1]), Object.freeze([2, 3])]);
export const imageBy = (matrix, [x, y]) => matrix.map(([p, q]) => p * x + q * y);
/** The points of the first picture: one that slides along y = 2x, one that stays on y = -x, one that leaves y = x. */
export const SLIDING = Object.freeze([1, 2]);
export const STILL = Object.freeze([1, -1]);
export const LEAVING = Object.freeze([-1, -1]);
/** One point on each of the lines y = 2x + k, and one on y = -x + 3. */
export const FAMILY = Object.freeze([Object.freeze({ k: 3, point: Object.freeze([0, 3]) }), Object.freeze({ k: 0, point: Object.freeze([0.5, 1]) }), Object.freeze({ k: -3, point: Object.freeze([1.5, 0]) })]);
export const OFF_POINT = Object.freeze([2.5, 0.5]);
/** The three standard transformations of lesson 6, each with the points that are followed. */
export const REFLECTION = Object.freeze({ matrix: Object.freeze([Object.freeze([0, 1]), Object.freeze([1, 0])]), points: Object.freeze([Object.freeze([2.5, -0.5]), Object.freeze([-1.5, -0.5])]) });
export const ENLARGEMENT = Object.freeze({ matrix: Object.freeze([Object.freeze([2, 0]), Object.freeze([0, 2])]), points: Object.freeze([Object.freeze([1, 1]), Object.freeze([-2, 1]), Object.freeze([-0.5, -1.5])]) });
export const QUARTER_TURN = Object.freeze({ matrix: Object.freeze([Object.freeze([0, -1]), Object.freeze([1, 0])]), point: Object.freeze([2, 1]) });

/** A plane with the same scale on both axes and no numbers on them: the points that matter are named. */
function equalPlane([xmin, xmax], [ymin, ymax], unit) {
  return plane({ xmin, xmax, ymin, ymax, left: 40, right: 40, top: 44, bottom: 28, width: 80 + unit * (xmax - xmin), height: 72 + unit * (ymax - ymin), tickLabels: false });
}

/** An arrow from one point to another in graph units, moved `aside` SVG units to the left of its own direction. */
function arrow(p, from, to, { aside = 0, cls = 'line' } = {}) {
  const [x1, y1, x2, y2] = [p.X(from[0]), p.Y(from[1]), p.X(to[0]), p.Y(to[1])];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const [ox, oy] = [aside * uy, -aside * ux];
  const at = (value) => Math.round(value * 100) / 100;
  const [tx, ty] = [x2 + ox - 9 * ux, y2 + oy - 9 * uy];
  const [bx, by] = [tx - 14 * ux, ty - 14 * uy];
  p.raw(`<g data-from="${from.join(',')}" data-to="${to.join(',')}"><line class="${cls}" x1="${at(x1 + ox + 9 * ux)}" y1="${at(y1 + oy + 9 * uy)}" x2="${at(bx)}" y2="${at(by)}"/>`
    + `<polygon class="arrowhead" points="${at(tx)},${at(ty)} ${at(bx - 7 * uy)},${at(by + 7 * ux)} ${at(bx + 7 * uy)},${at(by - 7 * ux)}"/></g>`);
}
const pair = ([x, y]) => `(${x}, ${y})`;

export const FIGURES = {
  // ---- lessons 3 and 4: an invariant line whose points slide, and a line of invariant points ----
  'invariant-points-lines-slide': () => {
    const p = equalPlane([-5.5, 7], [-6, 9.5], 40);
    p.line(-1.5, -3, 4.75, 9.5, { cls: 'curve' });
    p.line(-4, 4, 3, -3, { cls: 'curve-b' });
    p.line(-3.8, -3.8, 0.9, 0.9, { cls: 'guide' });
    const slid = imageBy(LINES_MATRIX, SLIDING);
    arrow(p, SLIDING, slid, { aside: 13 });
    const gone = imageBy(LINES_MATRIX, LEAVING);
    arrow(p, LEAVING, gone);
    p.point(SLIDING[0], SLIDING[1], { label: pair(SLIDING), dx: 14, dy: 10 });
    p.point(slid[0], slid[1], { label: pair(slid), dx: 22, dy: 10 });
    p.point(LEAVING[0], LEAVING[1], { label: pair(LEAVING), anchor: 'end', dx: -32, dy: 8 });
    p.point(gone[0], gone[1], { label: pair(gone), anchor: 'end', dx: -14, dy: 8 });
    p.point(STILL[0], STILL[1], { label: pair(STILL), dx: 18, dy: 0 });
    p.text(2.9, -2.2, 'stays where it is', { anchor: 'start' });
    p.text(3.9, 6.4, 'slides', { anchor: 'start' });
    p.text(3.9, 5.45, 'along', { anchor: 'start' });
    p.text(4.9, 9, 'y = 2x', { anchor: 'start' });
    p.text(-2.6, 3.3, 'y = -x', { anchor: 'start' });
    p.text(-3.6, -2.6, 'y = x', { anchor: 'end' });
    return p.svg({
      id: 'invariant-points-lines-slide',
      title: 'Points moved by the matrix with rows 2, 1 and 2, 3: along the line y = 2x, not at all on y = -x, and off the line y = x',
      desc: 'Axes marked x and y with the same scale on both. On the solid line y = 2x an arrow goes from (1, 2) to (4, 8), labelled: slides along. On the dashed line y = -x the point (1, -1) is marked: stays where it is. In the lower left an arrow goes from the point (-1, -1) on the faint line y = x to (-3, -5), which is off that line.',
    });
  },

  // ---- lesson 5: a family of parallel invariant lines, and a line that is not invariant ----
  'invariant-points-lines-family': () => {
    const p = equalPlane([-5, 8], [-4, 12], 38);
    // each line ends at its own height, so that each name sits by its own line's end
    const tops = new Map([[3, 11], [0, 8.6], [-3, 4.6]]);
    for (const { k } of FAMILY) p.line((-4 - k) / 2, -4, (tops.get(k) - k) / 2, tops.get(k), { cls: 'curve' });
    p.line(-5, 8, 7, -4, { cls: 'curve-b' });
    for (const { point } of FAMILY) {
      const image = imageBy(LINES_MATRIX, point);
      arrow(p, point, image, { aside: 12 });
      p.point(point[0], point[1]);
      p.point(image[0], image[1]);
    }
    const off = imageBy(LINES_MATRIX, OFF_POINT);
    arrow(p, OFF_POINT, off);
    p.point(OFF_POINT[0], OFF_POINT[1]);
    p.point(off[0], off[1]);
    p.text(4.35, 10.8, 'y = 2x + 3', { anchor: 'start' });
    p.text(4.65, 8.4, 'y = 2x', { anchor: 'start' });
    p.text(0.3, -3.6, 'y = 2x - 3', { anchor: 'start' });
    p.text(-4.9, 9.4, 'y = -x + 3', { anchor: 'start' });
    p.text(5.9, 6, 'off the', { anchor: 'start' });
    p.text(5.9, 6, 'line', { anchor: 'start', dy: 40 });
    return p.svg({
      id: 'invariant-points-lines-family',
      title: 'Three parallel lines y = 2x + k, each sent to itself by the matrix with rows 2, 1 and 2, 3, and the line y = -x + 3, which is not',
      desc: 'Axes marked x and y with the same scale on both. Three solid parallel lines are labelled y = 2x + 3, y = 2x and y = 2x - 3. On each a point has an arrow to its image on the same line: (0, 3) to (3, 9), (0.5, 1) to (2, 4) and (1.5, 0) to (3, 3). A dashed line is labelled y = -x + 3. Its point (2.5, 0.5) goes to (5.5, 6.5), which is labelled: off the line.',
    });
  },

  // ---- lesson 6: reflection, enlargement and quarter turn ----
  'invariant-points-lines-mirror': () => {
    const p = equalPlane([-4.2, 5], [-4.4, 3.5], 50);
    p.line(-3, -3, 3.5, 3.5, { cls: 'curve' });
    p.line(-1.5, 3.5, 4.3, -2.3, { cls: 'curve-b' });
    p.line(-3.5, 1.5, 2.2, -4.2, { cls: 'curve-b' });
    for (const point of REFLECTION.points) {
      const image = imageBy(REFLECTION.matrix, point);
      arrow(p, point, image, { aside: 13 });
      p.point(point[0], point[1]);
      p.point(image[0], image[1]);
    }
    p.text(2.8, 3.1, 'mirror', { anchor: 'end' });
    p.text(3.7, 1.2, 'every point');
    p.text(3.7, 1.2, 'on it stays', { dy: 40 });
    p.text(-1.7, 2.7, 'y = -x + 2', { anchor: 'end' });
    p.text(2.4, -4.2, 'y = -x - 2', { anchor: 'start' });
    return p.svg({
      id: 'invariant-points-lines-mirror',
      title: 'Reflection in the line y = x: the mirror stays, and each line at right angles to it is sent to itself',
      desc: 'Axes marked x and y with the same scale on both. The solid line y = x is labelled mirror, every point on it stays. Two dashed lines at right angles to it are labelled y = -x + 2 and y = -x - 2. On each, an arrow takes a point across the mirror to its image on the same line: (2.5, -0.5) to (-0.5, 2.5), and (-1.5, -0.5) to (-0.5, -1.5).',
    });
  },
  'invariant-points-lines-enlarge': () => {
    const p = equalPlane([-5, 5], [-4, 4], 46);
    for (const [x, y] of ENLARGEMENT.points) {
      const reach = Math.min(5 / Math.abs(x), 4 / Math.abs(y));
      p.line(-x * reach, -y * reach, x * reach, y * reach, { cls: 'curve-b' });
    }
    for (const point of ENLARGEMENT.points) {
      const image = imageBy(ENLARGEMENT.matrix, point);
      arrow(p, point, image, { aside: 13 });
      p.point(point[0], point[1]);
      p.point(image[0], image[1]);
    }
    p.text(2.8, -2.8, 'each line');
    p.text(2.8, -2.8, 'is kept', { dy: 40 });
    return p.svg({
      id: 'invariant-points-lines-enlarge',
      title: 'Enlargement with scale factor 2: every line through the origin is sent to itself',
      desc: 'Axes marked x and y with the same scale on both. Three dashed lines go through the origin, labelled together: each line is kept. On each, an arrow goes outwards along the line from a point to its image, twice as far from the origin: (1, 1) to (2, 2), (-2, 1) to (-4, 2) and (-0.5, -1.5) to (-1, -3).',
    });
  },
  'invariant-points-lines-turn': () => {
    const p = equalPlane([-4, 4.5], [-2, 3.5], 56);
    const [x, y] = QUARTER_TURN.point;
    const image = imageBy(QUARTER_TURN.matrix, QUARTER_TURN.point);
    p.line(-4, (-4 * y) / x, 4.5, (4.5 * y) / x, { cls: 'curve' });
    p.line(-image[0], -image[1], 1.75 * image[0], 1.75 * image[1], { cls: 'curve-b' });
    // the arc of the quarter turn, from the point to its image, and the square corner between the two lines
    const [radius, start] = [Math.hypot(x, y), Math.atan2(y, x)];
    p.parametric((t) => radius * Math.cos(t), (t) => radius * Math.sin(t), start + 0.08, start + Math.PI / 2 - 0.09, { cls: 'line' });
    const [tipX, tipY] = [p.X(image[0]), p.Y(image[1])];
    const [ux, uy] = [-Math.sin(start + Math.PI / 2), -Math.cos(start + Math.PI / 2)];
    const [hx, hy] = [tipX - 9 * ux, tipY - 9 * uy];
    p.raw(`<polygon class="arrowhead" points="${hx},${hy} ${hx - 14 * ux - 7 * uy},${hy - 14 * uy + 7 * ux} ${hx - 14 * ux + 7 * uy},${hy - 14 * uy - 7 * ux}"/>`);
    const along = [(0.4 * x) / radius, (0.4 * y) / radius];
    const across = [(0.4 * image[0]) / radius, (0.4 * image[1]) / radius];
    p.line(along[0], along[1], along[0] + across[0], along[1] + across[1], { cls: 'tick' });
    p.line(across[0], across[1], along[0] + across[0], along[1] + across[1], { cls: 'tick' });
    p.point(x, y, { label: pair(QUARTER_TURN.point), dx: 14, dy: 34 });
    p.point(image[0], image[1], { label: pair(image), anchor: 'end', dx: -18, dy: 26 });
    p.text(4.5, 2.8, 'a line', { anchor: 'end' });
    p.text(-1.9, 3, 'its image', { anchor: 'end' });
    p.text(2.2, -0.8, 'no line');
    p.text(2.2, -0.8, 'is kept', { dy: 40 });
    return p.svg({
      id: 'invariant-points-lines-turn',
      title: 'A quarter turn: a line through the origin lands at right angles to itself, so no line is kept',
      desc: 'Axes marked x and y with the same scale on both. A solid line through the origin is labelled: a line. A dashed line at right angles to it, marked with a square corner, is labelled: its image. An arc takes the point (2, 1) on the first line round to (-1, 2) on the second. Words say: no line is kept.',
    });
  },
  // ---- lesson 2: a shear, whose x-axis is a line of invariant points (the worked figure gives the numbers) ----
  'invariant-points-lines-shear': () => {
    const picture = transform([[1, 2], [0, 1]], { x: [-1, 4], y: [-1, 2], basisLabels: [`i${PRIME}`, `j${PRIME}`], basisLabelAlong: [0.5, 0.75] });
    return picture.svg({
      id: 'invariant-points-lines-shear',
      title: 'The unit square and its image under the matrix with rows 1, 2 and 0, 1',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a parallelogram with corners at (0, 0), (1, 0), (3, 1) and (2, 1). Two arrows from the origin, labelled i prime and j prime, go to (1, 0) and (2, 1): the columns of the matrix.',
    });
  },

  // ---- lessons 3 and 6: a stretch parallel to the x-axis ----
  'invariant-points-lines-stretch': () => {
    const picture = transform([[3, 0], [0, 1]], { x: [-1, 4], y: [-1, 3], square: false, basis: false });
    picture.shape([[0, 1], [1, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}`, labelAt: [0.76, 1.48] }); // the middle of T is on an edge of T prime
    return picture.svg({
      id: 'invariant-points-lines-stretch',
      title: 'A triangle T and its image T prime under the stretch parallel to the x-axis with scale factor 3',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (0, 1), (1, 1) and (1, 2). Its shaded image T prime has corners at (0, 1), (3, 1) and (3, 2). The corner at (0, 1) is on the y-axis and is in the same place in both.',
    });
  },

  // ---- a question: no answer in the title or description ----
  'invariant-points-lines-which-fixed': () => {
    const picture = transform([[1, 3], [0, 1]], { x: [-1, 5], y: [-1, 2], basis: false });
    return picture.svg({
      id: 'invariant-points-lines-which-fixed',
      title: 'The unit square and its image under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A dashed unit square sits against the axes, and a shaded four-sided shape is its image under the transformation.',
    });
  },
};
