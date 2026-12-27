// Figure for the Further Pure "Eigenvalues and eigenvectors" page (src/pages/courses/further-pure/eigenvalues-eigenvectors.html).
// It is a lesson picture, so its description may give the numbers. test-unit/further-eigenvalues-eigenvectors.test.mjs recomputes
// every point in it from the matrix (4, 1 / 2, 3), and checks that the two dashed lines are the lines through the origin that the
// matrix keeps in place.
//   1. The vectors (1, 1) and (1, 0), and their images (5, 5) and (4, 2), with the two invariant lines y = x and y = -2x.
import { plane } from '../../alevel/figure-lib.mjs';
import { yNameBesideAxis } from '../graph-marks.mjs';

/** The matrix of the figure. */
export const FIGURE_MATRIX = [[4, 1], [2, 3]];
const apply = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];

// both axes have the same scale: 76 pixels to the unit, so a line y = x really is drawn at 45 degrees
const RANGE = { xmin: -2, xmax: 6, ymin: -3, ymax: 6 };
const UNIT = 76;
const WIDTH = 720;
const HEIGHT = Math.round(UNIT * (RANGE.ymax - RANGE.ymin) + 44 + 52);

/** The two matrices of the worked examples "a negative eigenvalue" and "an eigenvalue of zero". */
export const MIRROR_MATRIX = [[0, 1], [1, 0]];
export const FLATTENING_MATRIX = [[1, 2], [2, 4]];

/** A plane with the same scale on both axes and no numbers on them: the points are named. */
const equalPlane = ([xmin, xmax], [ymin, ymax], unit) => plane({ xmin, xmax, ymin, ymax, left: 40, right: 40, top: 44, bottom: 28, width: 80 + unit * (xmax - xmin), height: 72 + unit * (ymax - ymin), tickLabels: false });

/** An arrow from one point to another, in graph units, stopping just short of the dot it points at. */
function arrow(graph, from, to) {
  const [x1, y1, x2, y2] = [graph.X(from[0]), graph.Y(from[1]), graph.X(to[0]), graph.Y(to[1])];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const [tx, ty] = [x2 - 9 * ux, y2 - 9 * uy];
  const [bx, by] = [tx - 16 * ux, ty - 16 * uy];
  const at = (value) => Math.round(value * 100) / 100;
  graph.raw(`<g data-from="${from.join(',')}" data-to="${to.join(',')}"><line class="line" x1="${at(x1)}" y1="${at(y1)}" x2="${at(bx)}" y2="${at(by)}"/>`
    + `<polygon class="arrowhead" points="${at(tx)},${at(ty)} ${at(bx - 8 * uy)},${at(by + 8 * ux)} ${at(bx + 8 * uy)},${at(by - 8 * ux)}"/></g>`);
}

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
    graph.text(4.4, 5.5, 'the line y = x', { anchor: 'end' });
    graph.text(2.9, -1.7, 'the line y = -2x', { anchor: 'start' });
    return yNameBesideAxis(graph.svg({
      id: 'eigenvalues-eigenvectors-lines',
      title: 'Two vectors and their images under the matrix with rows (4, 1) and (2, 3), with the two lines through the origin that the matrix keeps in place',
      desc: 'Axes marked x and y with the same scale on both, from minus 2 to 6 across and from minus 3 to 6 up. Two dashed lines pass through the origin: the line y = x and the line y = -2x. The dot v at (1, 1) and its image Av at (5, 5) are both on the line y = x, so the matrix has sent v to a point five times as far from the origin on the same line. The dot w at (1, 0) is sent to the dot Aw at (4, 2), which is not on the line through the origin and w, so w is turned as well as stretched.',
    }));
  },
  'eigenvalues-eigenvectors-mirror': () => {
    const graph = equalPlane([-4, 4.7], [-2, 2.5], 58);
    graph.line(-2, -2, 2, 2, { cls: 'curve-b' });
    const [kept, turned] = [[1, 1], [1, -1]];
    arrow(graph, turned, apply(MIRROR_MATRIX, turned));
    graph.point(kept[0], kept[1], { label: '(1, 1)', dx: 24, dy: 24 });
    graph.text(2.4, 2, 'stays:', { anchor: 'start' });
    graph.text(2.4, 1.35, 'eigenvalue 1', { anchor: 'start' });
    graph.point(turned[0], turned[1], { label: '(1, -1)', dx: 14, dy: 6 });
    const [x, y] = apply(MIRROR_MATRIX, turned);
    graph.point(x, y, { label: 'eigenvalue -1', anchor: 'end', dx: -6, dy: -20 });
    graph.text(-1.6, -1.6, 'mirror', { anchor: 'end', dx: -16, dy: -16 });
    return graph.svg({
      id: 'eigenvalues-eigenvectors-mirror',
      title: 'The reflection in the line y = x: one vector stays, and another is turned round',
      desc: 'Axes marked x and y with the same scale on both. A dashed line y = x is labelled mirror. The dot at (1, 1) is on the mirror, labelled (1, 1) and: stays, eigenvalue 1. An arrow goes from the dot at (1, -1) through the origin to the dot at (-1, 1), which is labelled: eigenvalue -1.',
    });
  },
  'eigenvalues-eigenvectors-zero': () => {
    const graph = equalPlane([-2, 9], [-2, 11], 40);
    graph.line(-1, -2, 5.5, 11, { cls: 'guide' });
    const [squashed, stretched] = [[2, -1], [1, 2]];
    arrow(graph, squashed, apply(FLATTENING_MATRIX, squashed));
    arrow(graph, stretched, apply(FLATTENING_MATRIX, stretched));
    graph.point(squashed[0], squashed[1], { label: '(2, -1)', dx: 14, dy: 8 });
    graph.point(stretched[0], stretched[1], { label: '(1, 2)', dx: 14, dy: 10 });
    const [x, y] = apply(FLATTENING_MATRIX, stretched);
    graph.point(x, y, { label: '(5, 10)', anchor: 'end', dx: -14, dy: 4 });
    graph.text(2.4, 0.5, 'eigenvalue 0', { anchor: 'start' });
    graph.text(3.8, 5.6, 'eigenvalue 5', { anchor: 'start' });
    return graph.svg({
      id: 'eigenvalues-eigenvectors-zero',
      title: 'A matrix that sends one vector to the origin and stretches another',
      desc: 'Axes marked x and y with the same scale on both. An arrow goes from the dot at (2, -1) to the origin, labelled: eigenvalue 0. A second arrow goes from the dot at (1, 2) along its own line, a thin dashed line, to the dot at (5, 10), labelled: eigenvalue 5.',
    });
  },
};
