// Figures for the Determinants page (src/pages/courses/further-pure/determinants.html).
// Each is drawn from the 2 by 2 matrix it shows, so a picture cannot disagree with the working. The figure that goes with a
// question has a title and description that do not give the answer.
import { plane, HATCH_FILL, HATCH_STROKE } from '../../alevel/figure-lib.mjs';
import { transform } from '../figure-lib.mjs';
import { sheet } from '../grid-lib.mjs';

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
const squarePlane = ({ xRange = X_RANGE, tickLabels = true } = {}) => plane({
  xmin: xRange[0], xmax: xRange[1], ymin: Y_RANGE[0], ymax: Y_RANGE[1], ...MARGIN, tickLabels,
  width: MARGIN.left + MARGIN.right + UNIT * (xRange[1] - xRange[0]),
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

// ---- the picture of two points with one image, shared with the Matrix inverses page ----
/**
 * The two points of the worked examples and their one image. `wayBack` adds what an inverse would have to do: an arrow back from
 * the image that forks towards both points, with a question mark. That version has more to hold, so its axes carry no numbers
 * (each point is named) and it reaches further to the left.
 */
export function sameImagePicture({ id, title, desc, wayBack = false }) {
  const xRange = wayBack ? [-2, 9] : X_RANGE;
  const p = squarePlane({ xRange, tickLabels: !wayBack });
  // (it starts just left of O, so that it does not run through the numbers on the axes)
  p.line(-0.4, IMAGE_LINE_GRADIENT * -0.4, X_RANGE[1], IMAGE_LINE_GRADIENT * X_RANGE[1], { cls: 'curve' });
  const [first, second] = SAME_IMAGE_POINTS;
  const target = imageUnderSingular(first);
  for (const start of SAME_IMAGE_POINTS) {
    const end = imageUnderSingular(start);
    arrow(p, start, end, 'curve-b', `data-from="${start.join(',')}" data-to="${end.join(',')}"`);
  }
  const named = (point, place) => p.point(point[0], point[1], { label: `(${point.join(', ')})`, ...place });
  named(first, wayBack ? { anchor: 'middle', dx: 0, dy: 42 } : { anchor: 'start', dx: 40, dy: -10 });
  named(second, wayBack ? { anchor: 'end', dx: -14, dy: 8 } : { anchor: 'start', dx: 8, dy: -32 });
  named(target, wayBack ? { anchor: 'end', dx: -4, dy: -30 } : { anchor: 'start', dx: 10, dy: 28 });
  if (wayBack) {
    // back from the image to a fork, then one branch towards each point, each stopping short of its dot
    const fork = [2.6, 3.7];
    p.line(target[0] - 0.15, target[1] + 0.12, fork[0], fork[1], { cls: 'tangent' });
    for (const point of SAME_IMAGE_POINTS) {
      const length = Math.hypot(point[0] - fork[0], point[1] - fork[1]);
      const stop = [0, 1].map((axis) => point[axis] + ((fork[axis] - point[axis]) * 0.25) / length);
      arrow(p, fork, stop, 'tangent', `data-back="${point.join(',')}"`);
    }
    p.text(fork[0], fork[1], '?', { cls: 'big', dy: -16 });
    p.text(7, 1.2, 'every image');
    p.text(7, 1.2, 'is on this line', { dy: 36 });
  } else {
    p.text(4.4, 4.4, 'every image is on this line');
  }
  return withMatrix(p.svg({ id, title, desc }));
}

// ---- lesson 6: crossing out the row and column of each entry of the top row ----
export const LETTERS = Object.freeze([Object.freeze(['a', 'b', 'c']), Object.freeze(['d', 'e', 'f']), Object.freeze(['g', 'h', 'i'])]);
export const EXPANSION_SIGNS = Object.freeze(['+', '\u2212', '+']);

// ---- Why it works: the matrix whose parallelogram is cut out of a rectangle (that of the area picture) ----
export const AREA_MATRIX = Object.freeze([Object.freeze([3, 1]), Object.freeze([1, 2])]);
const HALF = '\u00bd';

export const FIGURES = {
  'determinants-cross-out': () => {
    const [width, cell, step] = [500, 100, 390];
    const s = sheet(width, 3 * step);
    [0, 1, 2].forEach((column) => {
      const top = column * step + 62;
      s.text(width / 2, top - 30, EXPANSION_SIGNS[column], { cls: 'big' });
      const kept = [2, 3].flatMap((row) => [1, 2, 3].filter((col) => col !== column + 1).map((col) => [row, col]));
      s.grid({ x: width / 2 - 1.5 * cell, y: top, cell, entries: LETTERS, name: `piece-${column + 1}`, tinted: kept, ringed: [[1, column + 1]], struckRows: [1], struckCols: [column + 1] });
    });
    return s.svg({
      id: 'determinants-cross-out',
      title: 'The three pieces of the expansion along the top row: cross out the row and the column of a, then of b, then of c',
      desc: 'Three copies of the 3 by 3 grid of letters, rows a, b, c, then d, e, f, then g, h, i, one under another. In the first, under a plus sign, a is ringed, its row and column are struck through, and e, f, h, i are shaded. In the second, under a minus sign, b is ringed and d, f, g, i are shaded. In the third, under a plus sign, c is ringed and d, e, g, h are shaded.',
    });
  },
  'determinants-dissection': () => {
    const [[a, b], [c, d]] = AREA_MATRIX;
    const unit = 120;
    const [left, top] = [52, 16];
    const s = sheet(left + unit * (a + b) + 20, top + unit * (c + d) + 56);
    const X = (x) => left + unit * x;
    const Y = (y) => top + unit * (c + d - y);
    const polygon = (corners, cls, data, extra = '') => s.raw(`<polygon class="${cls}"${extra} data-piece="${data}" data-corners="${corners.map((corner) => corner.join(',')).join(' ')}" points="${corners.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}"/>`);
    const hatch = ' fill="url(#hatch)"';
    const dots = ' fill="url(#determinants-dissection-dots)"';
    s.raw(`<defs><pattern id="determinants-dissection-dots" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${HATCH_FILL}"/><circle cx="7" cy="7" r="2.5" fill="${HATCH_STROKE}"/></pattern></defs>`);
    polygon([[0, 0], [a, 0], [a, c]], 'shade', 'ac');
    polygon([[b, d], [b, c + d], [a + b, c + d]], 'shade', 'ac');
    polygon([[a, c], [a + b, c], [a + b, c + d]], 'shade-hatch', 'bd', hatch);
    polygon([[0, 0], [0, d], [b, d]], 'shade-hatch', 'bd', hatch);
    polygon([[a, 0], [a + b, 0], [a + b, c], [a, c]], 'shade-hatch', 'bc', dots);
    polygon([[0, d], [b, d], [b, c + d], [0, c + d]], 'shade-hatch', 'bc', dots);
    const stroke = (from, to, cls = 'tick') => s.line(X(from[0]), Y(from[1]), X(to[0]), Y(to[1]), cls);
    const outline = [[0, 0], [a + b, 0], [a + b, c + d], [0, c + d]];
    outline.forEach((corner, k) => stroke(corner, outline[(k + 1) % 4]));
    stroke([a, 0], [a, c]);
    stroke([a, c], [a + b, c]);
    stroke([0, d], [b, d]);
    stroke([b, d], [b, c + d]);
    const parallelogram = [[0, 0], [a, c], [a + b, c + d], [b, d]];
    parallelogram.forEach((corner, k) => stroke(corner, parallelogram[(k + 1) % 4], 'curve'));
    /** A label at (x, y) in graph units, on a paper box where the piece behind it is patterned. */
    const name = (x, y, words, boxed = 0) => {
      if (boxed) s.rect(X(x) - boxed / 2, Y(y) - 23, boxed, 38, 'box');
      s.text(X(x), Y(y) + 6, words);
    };
    name(2.3, 0.33, `${HALF}ac`);
    name(a + b - 2.3, c + d - 0.33, `${HALF}ac`);
    name(a + 0.71 * b, c + 0.27 * d, `${HALF}bd`, 66);
    name(0.29 * b, d - 0.27 * d, `${HALF}bd`, 66);
    name(a + b / 2, c / 2, 'bc', 50);
    name(b / 2, d + c / 2, 'bc', 50);
    name((a + b) / 2, (c + d) / 2, 'ad - bc');
    // the lengths, marked along the bottom and the left side
    for (const x of [0, a, a + b]) s.line(X(x), Y(0), X(x), Y(0) + 14, 'tick');
    for (const y of [0, d, c + d]) s.line(X(0) - 14, Y(y), X(0), Y(y), 'tick');
    s.text(X(a / 2), Y(0) + 34, 'a');
    s.text(X(a + b / 2), Y(0) + 34, 'b');
    s.text(X(0) - 22, Y(d / 2) + 8, 'd');
    s.text(X(0) - 22, Y(d + c / 2) + 8, 'c');
    return s.svg({
      id: 'determinants-dissection',
      title: 'The parallelogram inside a rectangle, with the six pieces round it',
      desc: 'A rectangle of width a + b and height c + d, drawn with a = 3, b = 1, c = 1 and d = 2. Inside it is a parallelogram with corners (0, 0), (3, 1), (4, 3) and (1, 2), labelled ad - bc. Round it are six pieces: two plain tinted triangles each of area half ac, two striped triangles each of area half bd, and two dotted rectangles each of area bc. The lengths a and b are marked along the bottom, and d and c up the left side.',
    });
  },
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
  'determinants-same-image': () => sameImagePicture({
    id: 'determinants-same-image',
    title: 'Two different points with the same image under the matrix with rows 2, 6 and 1, 3',
    desc: 'Axes marked x and y with the same scale on both. A solid straight line through the origin, y = x/2, is labelled: every image is on this line. A dashed arrow goes from the point (3, 0) to the point (6, 3) on the line, and a second dashed arrow goes from the point (0, 1) to the same point (6, 3).',
  }),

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
    const svg = picture.svg({
      id: 'determinants-which-area',
      title: 'The unit square and its image under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks; the numbers for the y axis are written up the left edge of the grid. A dashed unit square sits against the axes, and a shaded four-sided shape is its image under the transformation. One corner of the shaded shape is at the origin.',
    });
    // the shaded shape lies over the y axis, so the numbers for that axis go up the left edge of the grid, clear of everything (O stays put)
    const beside = String(+(picture.X(0) - 12).toFixed(2));
    return svg.replace(new RegExp(`x="${beside.replace('.', '[.]')}"( y="[^"]*" text-anchor="end">)(?!O<)`, 'g'), `x="${+(picture.X(-2) - 10).toFixed(2)}"$1`);
  },
};
