// Figure for the Further Pure "Eigenvalues and eigenvectors" page (src/pages/courses/further-pure/eigenvalues-eigenvectors.html).
// It is a lesson picture, so its description may give the numbers. test-unit/further-eigenvalues-eigenvectors.test.mjs recomputes
// every point in it from the matrix (4, 1 / 2, 3), and checks that the two dashed lines are the lines through the origin that the
// matrix keeps in place.
//   1. The vectors (1, 1) and (1, 0), and their images (5, 5) and (4, 2), with the two invariant lines y = x and y = -2x.
import { plane } from '../../alevel/figure-lib.mjs';

/** The matrix of the figure. */
export const FIGURE_MATRIX = [[4, 1], [2, 3]];
const apply = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];

// both axes have the same scale: 76 pixels to the unit, so a line y = x really is drawn at 45 degrees
const RANGE = { xmin: -2, xmax: 6, ymin: -3, ymax: 6 };
const UNIT = 76;
const WIDTH = 720;
const HEIGHT = Math.round(UNIT * (RANGE.ymax - RANGE.ymin) + 44 + 52);

export const FIGURES = {
  'eigenvalues-eigenvectors-lines': () => {
    const graph = plane({ ...RANGE, xstep: 1, ystep: 1, width: WIDTH, height: HEIGHT });
    // the line y = x stops just short of the origin on the lower left, so it does not cross the label O under the origin
    graph.line(-0.1, -0.1, RANGE.xmax, RANGE.xmax, { cls: 'guide' });
    graph.straight(-2, 0, { cls: 'guide' });
    const [vX, vY] = [1, 1];
    const [wX, wY] = [1, 0];
    const [avX, avY] = apply(FIGURE_MATRIX, [vX, vY]);
    const [awX, awY] = apply(FIGURE_MATRIX, [wX, wY]);
    graph.point(vX, vY, { label: 'v', dx: -14, dy: -14, anchor: 'end' });
    graph.point(avX, avY, { label: 'Av', dx: 14, dy: 34 });
    graph.point(wX, wY, { label: 'w', dx: 14, dy: -14 });
    graph.point(awX, awY, { label: 'Aw', dx: 14, dy: -14 });
    graph.text(2.2, 4.2, 'the line y = x', { anchor: 'end' });
    graph.text(2.9, -1.7, 'the line y = -2x', { anchor: 'start' });
    return graph.svg({
      id: 'eigenvalues-eigenvectors-lines',
      title: 'Two vectors and their images under the matrix with rows (4, 1) and (2, 3), with the two lines through the origin that the matrix keeps in place',
      desc: 'Axes marked x and y with the same scale on both, from minus 2 to 6 across and from minus 3 to 6 up. Two dashed lines pass through the origin: the line y = x and the line y = -2x. The dot v at (1, 1) and its image Av at (5, 5) are both on the line y = x, so the matrix has sent v to a point five times as far from the origin on the same line. The dot w at (1, 0) is sent to the dot Aw at (4, 2), which is not on the line through the origin and w, so w is turned as well as stretched.',
    });
  },
};
