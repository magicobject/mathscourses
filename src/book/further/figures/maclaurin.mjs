// Figures for the Further Pure "Maclaurin series" page (src/pages/courses/further-pure/maclaurin.html).
//
// The one figure is a lesson picture: y = sin x with its Maclaurin polynomials of degrees 1, 3 and 5. The curves are told apart by
// line style as well as colour, and the key under the graph names each by its degree only, so no coefficient is printed in the
// picture (the page asks for them). test-unit/further-maclaurin.test.mjs recomputes each curve from the drawn path.
import { plane, label } from '../../alevel/figure-lib.mjs';
import { yNameBesideAxis } from '../graph-marks.mjs';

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

/** plane() has no option for a dash pattern on a curve, so the degree 6 curve (the only one of class "tangent") is given it here. */
const withDashDot = (svg) => svg.replace('<path class="tangent" ', `<path class="tangent" ${DASH_DOT} `);

// ---- lesson 4: ln(1 + x), where its series can and cannot be trusted ----

export const lnOnePlus = (x) => Math.log(1 + x);
/** The Maclaurin polynomial of ln(1 + x) with the terms up to x to the power `degree`. */
export const lnPolynomial = (degree) => (x) => {
  let total = 0;
  for (let r = 1; r <= degree; r += 1) total += ((r % 2 ? 1 : -1) * x ** r) / r;
  return total;
};
export const LN_BOX = Object.freeze({ xmin: -1.2, xmax: 3, ymin: -3, ymax: 3.9 });
export const LN_CURVES = Object.freeze([
  { name: 'y = ln(1 + x)', degree: null, cls: 'curve', attributes: '' },
  { name: 'degree 2', degree: 2, cls: 'curve-c', attributes: '' },
  { name: 'degree 3', degree: 3, cls: 'curve-b', attributes: '' },
  { name: 'degree 6', degree: 6, cls: 'tangent', attributes: DASH_DOT },
]);
/** x in the worked example "an x that is too big", and how many terms its running totals use. */
export const TOO_BIG = Object.freeze({ x: 2, terms: 5 });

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
    const picture = graph.svg({
      id: 'maclaurin-sine',
      title: 'The graph of y equals sin x with three polynomials of degrees 1, 3 and 5 that copy it near 0',
      desc: 'A graph with x from minus 2 pi to 2 pi and y from minus 3 to 3, with a dot at the origin. The solid wave y equals sin x goes up and down between 1 and minus 1. Three other curves pass through the origin and lie almost on top of the wave near it. The dotted straight line of degree 1 leaves the wave first. The dashed curve of degree 3 follows the wave further, over its first peak and trough, then turns away sharply. The curve of degree 5, broken into long and short dashes, stays close for longer still before it too shoots away. A key under the graph names each line.',
    }).replace(/<path class="tangent"/, `<path class="tangent" ${DASH_DOT}`);
    return yNameBesideAxis(picture);
  },

  'maclaurin-log-range': () => {
    const plotHeight = 440;
    const keyRow = 40;
    const height = 44 + plotHeight + 20 + keyRow * LN_CURVES.length;
    const graph = plane({ ...LN_BOX, xstep: 1, ystep: 1, width: 540, height, left: 40, right: 40, top: 44, bottom: height - 44 - plotHeight, tickLabels: false });
    for (const { degree, cls } of LN_CURVES) graph.curve(degree === null ? lnOnePlus : lnPolynomial(degree), { cls, from: degree === null ? -0.96 : LN_BOX.xmin, samples: 600 });
    graph.vline(1, { cls: 'guide' });
    graph.text(1, 3.6, 'range to', { anchor: 'start', dx: 12 });
    graph.text(1, 3.6, 'x = 1', { anchor: 'start', dx: 12, dy: 42 });
    graph.text(-1, 0, '\u22121', { dy: 34 });
    graph.text(2, 0, '2', { dx: 20, dy: -12 });
    graph.text(3, 0, '3', { dy: 34 });
    for (const y of [-2, -1, 1, 2, 3]) graph.text(0, y, y < 0 ? `\u2212${-y}` : String(y), { anchor: 'end', dx: -12, dy: 8 });
    LN_CURVES.forEach(({ name, cls, attributes }, index) => {
      const y = 44 + plotHeight + 34 + keyRow * index;
      graph.raw(`<line class="${cls}" ${attributes} x1="90" y1="${y}" x2="190" y2="${y}"/>`);
      graph.note(206, y + 8, name);
    });
    return withDashDot(graph.svg({
      id: 'maclaurin-log-range',
      title: 'The curve y = ln(1 + x) and three of its Maclaurin polynomials, with a line marking x = 1',
      desc: 'A graph with x from minus 1.2 to 3. The solid curve y equals ln of 1 plus x climbs through the origin. A dotted curve of degree 2, a dashed curve of degree 3 and a red curve of degree 6 broken into long and short dashes stay close to it between about minus a half and 1. A dashed upright line at x equals 1 is labelled as the end of the range. To the right of it the three polynomials leave the curve: degree 2 falls away, degree 3 climbs off the top and degree 6 plunges off the bottom. A key under the graph gives the line style of each.',
    }));
  },

  'maclaurin-too-big': () => {
    const totals = Array.from({ length: TOO_BIG.terms }, (_, index) => lnPolynomial(index + 1)(TOO_BIG.x));
    const graph = plane({ xmin: 0, xmax: 5.6, ymin: -2.4, ymax: 6, xstep: 1, ystep: 2, width: 520, height: 500, left: 56, right: 40, top: 44, bottom: 60, xlabel: 'n', ylabel: 'total', tickLabels: false });
    graph.hline(Math.log(1 + TOO_BIG.x));
    totals.slice(1).forEach((total, index) => graph.line(index + 1, totals[index], index + 2, total, { cls: 'line' }));
    totals.forEach((total, index) => graph.point(index + 1, total));
    const places = [{ dx: -12, dy: -12, anchor: 'end' }, { dx: -12, dy: 34, anchor: 'end' }, { dx: -6, dy: -18, anchor: 'end' }, { dx: -14, dy: 14, anchor: 'end' }, { dx: -16, dy: 8, anchor: 'end' }];
    totals.forEach((total, index) => graph.text(index + 1, total, String(Math.round(total * 100) / 100).replace('-', '\u2212'), places[index]));
    for (const n of [1, 2, 3, 4, 5]) graph.text(n, -2.4, String(n), { dy: 34 });
    graph.text(5.6, Math.log(1 + TOO_BIG.x), 'ln 3', { anchor: 'end', dy: -12 });
    for (const y of [-2, 2, 4]) graph.text(0, y, y < 0 ? `\u2212${-y}` : String(y), { anchor: 'end', dx: -12, dy: 8 });
    return graph.svg({
      id: 'maclaurin-too-big',
      title: 'The running totals of the series of ln(1 + x) with x = 2, swinging further and further from ln 3',
      desc: 'A graph of the running total against the number of terms n, from 1 to 5. Five dots joined by straight pieces zigzag: 2, then 0, then 2.67, then minus 1.33, then 5.07. A dashed level line marks ln 3, about 1.1. The dots swing above and below the line, further from it each time.',
    });
  },
};
