// Figures for the Further Pure "Diagonalisation" page (src/pages/courses/further-pure/diagonalisation.html).
// Both are lesson pictures, so their descriptions may give the numbers. test-unit/further-diagonalisation.test.mjs recomputes every
// point in them from the matrix, and checks that each dashed line is a line through the origin that the matrix keeps in place.
//   1. The matrix (7, -2 / 4, 1) applied to its two eigenvectors (1, 2) and (1, 1): the first is stretched by 3 along y = 2x, the
//      second by 5 along y = x. These two lines are the new axes that the matrix is diagonalised along.
//   2. The matrix with columns (0.7, 0.3) and (0.4, 0.6), applied again and again to the point (1, 0): the points move along the line
//      x + y = 1 and settle at (4/7, 3/7), which is the eigenvector for the eigenvalue 1.
import { plane } from '../../alevel/figure-lib.mjs';

/** The matrix of the first figure, and its two eigenpairs (eigenvalue, eigenvector). */
export const AXES_MATRIX = [[7, -2], [4, 1]];
export const AXES_EIGENPAIRS = [[3, [1, 2]], [5, [1, 1]]];
/** The matrix of the second figure: every column adds to 1. */
export const SETTLING_MATRIX = [[0.7, 0.4], [0.3, 0.6]];
/** The points of the second figure that are labelled, as powers of the matrix applied to (1, 0). */
export const SETTLING_POWERS = [0, 1, 2];
export const SETTLING_LIMIT = [4 / 7, 3 / 7];

const apply = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];
/** The point (1, 0) after `times` applications of the matrix. */
export const settlingPoint = (times) => { let point = [1, 0]; for (let step = 0; step < times; step += 1) point = apply(SETTLING_MATRIX, point); return point; };

// first figure: both axes have the same scale, 76 pixels to the unit, so a line y = x really is drawn at 45 degrees
const AXES_RANGE = { xmin: -1, xmax: 7, ymin: -1, ymax: 6.5 };
const AXES_UNIT = 76;
const AXES_WIDTH = 720;
const AXES_HEIGHT = Math.round(AXES_UNIT * (AXES_RANGE.ymax - AXES_RANGE.ymin) + 44 + 52);

export const FIGURES = {
  'diagonalisation-axes': () => {
    const graph = plane({ ...AXES_RANGE, xstep: 1, ystep: 1, width: AXES_WIDTH, height: AXES_HEIGHT });
    // the two dashed lines stop just short of the origin, so neither crosses the label O under it
    graph.line(0.2, 0.4, 3.25, 6.5, { cls: 'guide' });
    graph.line(0.25, 0.25, 6.5, 6.5, { cls: 'guide' });
    const [[, first], [, second]] = AXES_EIGENPAIRS;
    const [firstImageX, firstImageY] = apply(AXES_MATRIX, first);
    const [secondImageX, secondImageY] = apply(AXES_MATRIX, second);
    graph.point(first[0], first[1], { label: 'v_1', dx: -14, dy: -6, anchor: 'end' });
    graph.point(firstImageX, firstImageY, { label: 'Mv_1', dx: -14, dy: 4, anchor: 'end' });
    graph.point(second[0], second[1], { label: 'v_2', dx: 14, dy: 28 });
    graph.point(secondImageX, secondImageY, { label: 'Mv_2', dx: 14, dy: 32 });
    graph.text(0.3, 6.25, 'y = 2x', { anchor: 'start' });
    graph.text(6.9, 3.6, 'y = x', { anchor: 'end' });
    return graph.svg({
      id: 'diagonalisation-axes',
      title: 'The matrix with rows (7, -2) and (4, 1) applied to two vectors that it only stretches, v_1 along the line y = 2x and v_2 along the line y = x',
      desc: 'Axes marked x and y with the same scale on both, from minus 1 to 7 across and from minus 1 to 6.5 up. Two dashed lines pass through the origin: the line y = 2x and the line y = x. The dot v_1 at (1, 2) and its image Mv_1 at (3, 6) are both on the line y = 2x, three times as far from the origin, because the eigenvalue is 3. The dot v_2 at (1, 1) and its image Mv_2 at (5, 5) are both on the line y = x, five times as far out, because the eigenvalue is 5. Along these two lines the matrix does nothing but stretch, so they make the natural pair of axes for it.',
    });
  },
  'diagonalisation-settling': () => {
    // the axes cross at (0.5, 0), not the origin, so the tick numbers are written here and the plane's own "O" and end numbers are left out
    const graph = plane({ xmin: 0.5, xmax: 1.1, ymin: 0, ymax: 0.5, xstep: 0.1, ystep: 0.1, width: 720, height: 440, tickLabels: false });
    for (const x of [0.6, 0.7, 0.8, 0.9, 1]) graph.text(x, 0, String(x), { cls: 'small', dy: 32 });
    for (const y of [0.1, 0.2, 0.3, 0.4]) graph.text(0.5, y, String(y), { cls: 'small', anchor: 'end', dx: -12, dy: 6 });
    graph.line(0.5, 0.5, 1, 0, { cls: 'guide' });
    SETTLING_POWERS.forEach((times) => {
      const [x, y] = settlingPoint(times);
      graph.point(x, y, { label: `p_${times}`, dx: 14, dy: -14 });
    });
    graph.point(SETTLING_LIMIT[0], SETTLING_LIMIT[1], { label: 'limit', dx: -10, dy: 40, anchor: 'end' });
    graph.text(0.84, 0.44, 'the line x + y = 1', { anchor: 'start' });
    return graph.svg({
      id: 'diagonalisation-settling',
      title: 'The point (1, 0) moved again and again by a matrix whose columns add to 1, with the dots p_0, p_1 and p_2 and the point where they settle',
      desc: 'A graph with x from 0.5 to 1.1 and y from 0 to 0.5. A dashed line runs down from the top left to the point (1, 0), the line x + y = 1. The dot p_0 is at (1, 0), the dot p_1 is at (0.7, 0.3) and the dot p_2 is at (0.61, 0.39), all on that line and each closer than the last to the dot marked limit at (4/7, 3/7), about (0.571, 0.429). Each application of the matrix leaves a point on the line and cuts the distance to the limit to three tenths of what it was.',
    });
  },
};
