// Figures for the Determinants page (src/pages/courses/further-pure/determinants.html).
// Each is drawn from the 2 by 2 matrix it shows, so a picture cannot disagree with the working. The figure that goes with a
// question has a title and description that do not give the answer.
import { plane } from '../../alevel/figure-lib.mjs';
import { transform } from '../figure-lib.mjs';

const PRIME = '\u2032';

// ---- lesson 4: the singular matrix of the two worked examples, which squashes the plane onto one line ----
export const SINGULAR = Object.freeze([Object.freeze([2, 6]), Object.freeze([1, 3])]);
export const SAME_IMAGE_POINTS = Object.freeze([Object.freeze([3, 0]), Object.freeze([0, 1])]);
export const imageUnderSingular = ([x, y]) => SINGULAR.map(([p, q]) => p * x + q * y);
/** The gradient of the line every image lies on: that of the first column. */
export const IMAGE_LINE_GRADIENT = SINGULAR[1][0] / SINGULAR[0][0];
const X_RANGE = [-1, 9];
const Y_RANGE = [-1, 5];
const UNIT = 46;
const MARGIN = { left: 40, right: 40, top: 44, bottom: 44 };

/** A plane with the same scale on both axes (UNIT SVG units to one unit along either). */
const squarePlane = () => plane({
  xmin: X_RANGE[0], xmax: X_RANGE[1], ymin: Y_RANGE[0], ymax: Y_RANGE[1], ...MARGIN,
  width: MARGIN.left + MARGIN.right + UNIT * (X_RANGE[1] - X_RANGE[0]),
  height: MARGIN.top + MARGIN.bottom + UNIT * (Y_RANGE[1] - Y_RANGE[0]),
});

/** An arrow from one point to another, both in graph units. */
function arrow(p, from, to, cls, data) {
  const [x1, y1, x2, y2] = [p.X(from[0]), p.Y(from[1]), p.X(to[0]), p.Y(to[1])];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const [bx, by] = [x2 - 18 * ux, y2 - 18 * uy];
  const at = (value) => Math.round(value * 100) / 100;
  p.raw(`<g ${data}><line class="${cls}" x1="${at(x1)}" y1="${at(y1)}" x2="${at(bx)}" y2="${at(by)}"/>`
    + `<polygon class="arrowhead" points="${at(x2)},${at(y2)} ${at(bx - 8 * uy)},${at(by + 8 * ux)} ${at(bx + 8 * uy)},${at(by - 8 * ux)}"/></g>`);
}

const withMatrix = (svg) => svg.replace('<svg ', `<svg data-unit="${UNIT}" data-matrix="${SINGULAR.flat().join(',')}" `);

export const FIGURES = {
  'determinants-squash': () => {
    const p = squarePlane();
    const square = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const corners = square.map(imageUnderSingular);
    const pixels = (points) => points.map(([x, y]) => `${p.X(x)},${p.Y(y)}`).join(' ');
    p.raw(`<polygon class="curve" data-image="${corners.map((corner) => corner.join(',')).join(' ')}" points="${pixels(corners)}"/>`);
    p.raw(`<polygon class="curve-b" data-object="${square.map((corner) => corner.join(',')).join(' ')}" points="${pixels(square)}"/>`);
    [0, 1].forEach((column) => {
      const tip = [SINGULAR[0][column], SINGULAR[1][column]];
      arrow(p, [0, 0], tip, 'line', `data-column="${column + 1}" data-z="${tip.join(',')}"`);
      p.text(tip[0], tip[1], `(${tip.join(', ')})`, { anchor: 'start', dx: 8, dy: 28 });
    });
    const far = corners[2];
    p.point(far[0], far[1], { label: `(${far.join(', ')})`, anchor: 'middle', dx: 0, dy: -20 });
    p.text(3.9, 3.5, 'image of the square');
    return withMatrix(p.svg({
      id: 'determinants-squash',
      title: 'The unit square and its image under the matrix with rows 2, 6 and 1, 3',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its image is not a four-sided shape: all four corners land on one straight segment from (0, 0) to (8, 4). Two arrows from the origin lie along that segment, to (2, 1) and to (6, 3): the columns of the matrix.',
    }));
  },
  'determinants-same-image': () => {
    const p = squarePlane();
    // (it starts just left of O, so that it does not run through the numbers on the axes)
    p.line(-0.4, IMAGE_LINE_GRADIENT * -0.4, X_RANGE[1], IMAGE_LINE_GRADIENT * X_RANGE[1], { cls: 'curve' });
    const [first, second] = SAME_IMAGE_POINTS;
    const target = imageUnderSingular(first);
    for (const start of SAME_IMAGE_POINTS) {
      const end = imageUnderSingular(start);
      arrow(p, start, end, 'curve-b', `data-from="${start.join(',')}" data-to="${end.join(',')}"`);
    }
    p.point(first[0], first[1], { label: `(${first.join(', ')})`, anchor: 'start', dx: 40, dy: -10 });
    p.point(second[0], second[1], { label: `(${second.join(', ')})`, anchor: 'start', dx: 8, dy: -32 });
    p.point(target[0], target[1], { label: `(${target.join(', ')})`, anchor: 'start', dx: 10, dy: 28 });
    p.text(4.4, 4.4, 'every image is on this line');
    return withMatrix(p.svg({
      id: 'determinants-same-image',
      title: 'Two different points with the same image under the matrix with rows 2, 6 and 1, 3',
      desc: 'Axes marked x and y with the same scale on both. A solid straight line through the origin, y = x/2, is labelled: every image is on this line. A dashed arrow goes from the point (3, 0) to the point (6, 3) on the line, and a second dashed arrow goes from the point (0, 1) to the same point (6, 3).',
    }));
  },

  // ---- lesson 2: the unit square becomes a parallelogram whose area is the determinant (the worked figure gives the numbers) ----
  'determinants-area': () => {
    const picture = transform([[3, 1], [1, 2]], { x: [-1, 5], y: [-1, 4], width: 480, basisLabels: [`i${PRIME}`, `j${PRIME}`], basisLabelAlong: [0.74, 0.84] });
    return picture.svg({
      id: 'determinants-area',
      title: 'The unit square and its image under the matrix with rows 3, 1 and 1, 2',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a parallelogram with corners at (0, 0), (3, 1), (4, 3) and (1, 2). Two arrows from the origin, labelled i prime and j prime, go to (3, 1) and (1, 2): the columns of the matrix. The parallelogram has area 5.',
    });
  },

  // ---- lesson 3: a reflection with a stretch turns a triangle over ----
  'determinants-flip': () => {
    const picture = transform([[1, 0], [0, -2]], { x: [-1, 4], y: [-5, 3], width: 480, square: false, basis: false });
    picture.shape([[1, 1], [3, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'determinants-flip',
      title: 'A triangle T and its image T prime under the matrix with rows 1, 0 and 0, minus 2',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (1, 1), (3, 1) and (1, 2), and area 1. Its shaded image T prime lies below the x-axis, with corners at (1, -2), (3, -2) and (1, -4), and area 2. Going round T in the order (1, 1), (3, 1), (1, 2) is anticlockwise. The image corners in the same order go round clockwise.',
    });
  },

  // ---- a question: no answer in the title or description ----
  'determinants-which-area': () => {
    const picture = transform([[2, -1], [1, 3]], { x: [-2, 3], y: [-1, 5], width: 480, basis: false });
    return picture.svg({
      id: 'determinants-which-area',
      title: 'The unit square and its image under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A dashed unit square sits against the axes, and a shaded four-sided shape is its image under the transformation. One corner of the shaded shape is at the origin.',
    });
  },
};
