// Figures for the Further Pure "Maclaurin series" page (src/pages/courses/further-pure/maclaurin.html).
//
// The one figure is a lesson picture: y = sin x with its Maclaurin polynomials of degrees 1, 3 and 5. The curves are told apart by
// line style as well as colour, and the key under the graph names each by its degree only, so no coefficient is printed in the
// picture (the page asks for them). test-unit/further-maclaurin.test.mjs recomputes each curve from the drawn path.
import { plane, label } from '../../alevel/figure-lib.mjs';

/** The Maclaurin polynomial of sin x with the terms up to x to the power `degree`, built from the derivatives 0, 1, 0, -1 of sin at 0. */
export const sinPolynomial = (degree) => (x) => {
  let total = 0;
  let term = 1; // x to the r over r factorial
  for (let r = 0; r <= degree; r += 1) {
    total += [0, 1, 0, -1][r % 4] * term;
    term *= x / (r + 1);
  }
  return total;
};

export const BOX = Object.freeze({ xmin: -2 * Math.PI, xmax: 2 * Math.PI, ymin: -3, ymax: 3 });

const PI_SIGN = String.fromCodePoint(0x3c0);
const WIDTH = 600;
const PLOT_HEIGHT = 420;
const KEY_ROW_HEIGHT = 36;
const MARGIN = Object.freeze({ left: 40, right: 40, top: 44, bottom: 20 });
const DASH_DOT = 'stroke-dasharray="18 7 3 7"';

/** The curves, in the order of the key. Degree 5 is the red line broken into long and short dashes. */
export const CURVES = Object.freeze([
  { name: 'y = sin x', degree: null, cls: 'curve', attributes: '' },
  { name: 'degree 1', degree: 1, cls: 'curve-c', attributes: '' },
  { name: 'degree 3', degree: 3, cls: 'curve-b', attributes: '' },
  { name: 'degree 5', degree: 5, cls: 'tangent', attributes: DASH_DOT },
]);

/**
 * The numbers on the axes, placed by hand so that no curve runs through one: each sits on the side of its axis, and of its tick, that the
 * curves leave clear. `dx` and `dy` are in SVG units from the tick.
 */
const AXIS_NUMBERS = Object.freeze([
  { x: -2 * Math.PI, y: 0, text: `\u22122${PI_SIGN}`, dx: 0, dy: 32 },
  { x: -Math.PI, y: 0, text: `\u2212${PI_SIGN}`, dx: -18, dy: 32 },
  { x: Math.PI, y: 0, text: PI_SIGN, dx: 14, dy: -10 },
  { x: 2 * Math.PI, y: 0, text: `2${PI_SIGN}`, dx: -18, dy: -12 },
  ...[1, 2, 3].map((y) => ({ x: 0, y, text: String(y), dx: -18, dy: 6 })),
  ...[-1, -2, -3].map((y) => ({ x: 0, y, text: `\u2212${-y}`, dx: 26, dy: 6 })),
]);

export const FIGURES = {
  // ---- lesson 1: sin x and three polynomials that copy it near 0 ----
  'maclaurin-sine': () => {
    const height = MARGIN.top + PLOT_HEIGHT + MARGIN.bottom + KEY_ROW_HEIGHT * CURVES.length;
    const graph = plane({
      ...BOX, xstep: Math.PI, ystep: 1, width: WIDTH, height, ...MARGIN, bottom: height - MARGIN.top - PLOT_HEIGHT, tickLabels: false,
    });
    for (const { degree, cls } of CURVES) graph.curve(degree === null ? Math.sin : sinPolynomial(degree), { cls, samples: 600 });
    graph.point(0, 0);
    for (const { x, y, text, dx, dy } of AXIS_NUMBERS) graph.text(x, y, text, { cls: 'small', dx, dy });
    CURVES.forEach(({ name, cls, attributes }, index) => {
      const y = MARGIN.top + PLOT_HEIGHT + MARGIN.bottom + KEY_ROW_HEIGHT * index + KEY_ROW_HEIGHT / 2;
      graph.raw(`<g class="key-row"><line class="${cls}" ${attributes} x1="150" y1="${y}" x2="230" y2="${y}"/><text class="svg-t" x="246" y="${y + 8}" text-anchor="start">${label(name)}</text></g>`);
    });
    return graph.svg({
      id: 'maclaurin-sine',
      title: 'The graph of y equals sin x with three polynomials of degrees 1, 3 and 5 that copy it near 0',
      desc: 'A graph with x from minus 2 pi to 2 pi and y from minus 3 to 3, with a dot at the origin. The solid wave y equals sin x goes up and down between 1 and minus 1. Three other curves pass through the origin and lie almost on top of the wave near it. The dotted straight line of degree 1 leaves the wave first. The dashed curve of degree 3 follows the wave further, over its first peak and trough, then turns away sharply. The curve of degree 5, broken into long and short dashes, stays close for longer still before it too shoots away. A key under the graph names each line.',
    }).replace(/<path class="tangent"/, `<path class="tangent" ${DASH_DOT}`);
  },
};
