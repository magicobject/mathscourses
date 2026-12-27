// Figures for the Further Pure "Graphs of rational functions" page (src/pages/courses/further-pure/rational-graphs.html).
//
// Every curve is drawn from its own function, and test-unit/further-rational-graphs.test.mjs checks each picture against that
// function: the asymptotes are found again from the function, and the dots and the open circle are checked against it. Most
// are lesson pictures and may give the numbers; the two "which-" ones belong to questions, so their titles, descriptions and labels
// never say where an asymptote is or where a curve meets a line.
//   1. y = (2x + 2)/(x - 1): asymptotes x = 1 and y = 2, and the two intercepts.
//   2. y = (2x - 4)/(x + 1): branches in the other two corners.
//   3. y = (x - 1)(x - 5)/((x + 1)(x - 3)): three pieces, and a crossing of the horizontal asymptote.
//   4. y = (x + 1)/(x + 2) with the single point x = 2 missing (a common factor was cancelled).
//   5. y = (x^2 - x - 2)/(x - 3): the oblique asymptote y = x + 2.
//   6. y = x^3/(x^2 - 4): a curve that crosses its own oblique asymptote.
//   7. y = (x^2 - 2x + 5)/(x - 1): the lines y = 4 and y = -4 touch it at its turning points.
//   8. (question figure) y = (4x - 8)/(x + 2) with its asymptotes, unlabelled.
//   9. (question figure) y = 5x/(x^2 + 4) and the line y = 1.
//   Also three more shapes for lesson 2 (a squared factor in the denominator, one in the numerator, a denominator that is never zero),
//   and curve 3 drawn twice more for lesson 5, with the parts at y >= 0 and at y > 1 drawn heavy.
// The numbers along the scales are written round the edge of the picture, where no curve runs, so that none is ever drawn through.
import { plane, label } from '../../alevel/figure-lib.mjs';
import { axisStretch, heavyCurve, numbersAtEdges } from '../graph-marks.mjs';

export const linearOverLinear = (x) => (2 * x + 2) / (x - 1);
export const linearOverLinearOther = (x) => (2 * x - 4) / (x + 1);
export const threePieces = (x) => ((x - 1) * (x - 5)) / ((x + 1) * (x - 3));
/** After the common factor (x - 2) is cancelled from (x^2 - x - 2)/(x^2 - 4): the point x = 2 is still missing. */
export const withHole = (x) => (x + 1) / (x + 2);
export const obliqueCurve = (x) => (x * x - x - 2) / (x - 3);
export const obliqueCrossing = (x) => (x * x * x) / (x * x - 4);
export const rangeCurve = (x) => (x * x - 2 * x + 5) / (x - 1);
export const questionLinear = (x) => (4 * x - 8) / (x + 2);
export const bellCurve = (x) => (5 * x) / (x * x + 4);
/** Heavier than a curve, and thin enough that the curve and the axis stay apart where the curve runs close to the axis. */
const HEAVY_STROKE = 7;

/** The scale numbers, written along the bottom and left edges of the picture (outside the grid, so nothing is drawn through them). */
function edgeNumbers(graph, { xstep, ystep, skipX = [], skipY = [], xtext = String, ytext = String }) {
  const bottom = graph.Y(graph.ymin) + 36;
  // up the side first: the stylesheet lowers a centred number that follows a tick
  for (let y = Math.ceil(graph.ymin / ystep) * ystep; y <= graph.ymax + 1e-9; y += ystep) {
    if (skipY.some((skipped) => Math.abs(skipped - y) < 1e-9)) continue;
    graph.raw(`<text class="svg-t small" x="${(graph.X(graph.xmin) - 10).toFixed(2)}" y="${(graph.Y(y) + 7).toFixed(2)}" text-anchor="end">${label(ytext(Math.round(y * 1000) / 1000))}</text>`);
  }
  for (let x = Math.ceil(graph.xmin / xstep) * xstep; x <= graph.xmax + 1e-9; x += xstep) {
    if (skipX.some((skipped) => Math.abs(skipped - x) < 1e-9)) continue;
    graph.raw(`<text class="svg-t small" x="${graph.X(x).toFixed(2)}" y="${bottom.toFixed(2)}" text-anchor="middle">${label(xtext(Math.round(x * 1000) / 1000))}</text>`);
  }
}

const picture = (window, steps) => plane({ ...window, ...steps, xlabel: 'x', ylabel: 'y', tickLabels: false });

/** The three new shapes of lesson 2. */
export const squaredDenominator = (x) => (x + 1) / (x - 2) ** 2;
export const squaredNumerator = (x) => (x * x) / (x * x - 4);
export const neverZeroDenominator = (x) => (2 * x * x - 8) / (x * x + 4);

/** Lesson 5: the curve of lesson 2 again, with the parts that answer an inequality drawn heavy, on the curve and on the x-axis. */
const EDGE = Object.freeze({ xmin: -4, xmax: 8, ymin: -6, ymax: 6 });
export const ON_OR_ABOVE_AXIS = Object.freeze([
  { from: EDGE.xmin, to: -1, fromEnd: 'goes on', toEnd: 'left out' }, { from: 1, to: 3, fromEnd: 'included', toEnd: 'left out' }, { from: 5, to: EDGE.xmax, fromEnd: 'included', toEnd: 'goes on' },
]);
export const ABOVE_ONE = Object.freeze([
  { from: EDGE.xmin, to: -1, fromEnd: 'goes on', toEnd: 'left out' }, { from: 2, to: 3, fromEnd: 'left out', toEnd: 'left out' },
]);
function threePiecesWithParts(parts) {
  const graph = plane({ ...EDGE, width: 540, height: 530, left: 56, right: 40, top: 48, bottom: 98, xstep: 1, ystep: 2, tickLabels: false });
  numbersAtEdges(graph, { xstep: 2, ystep: 2 });
  graph.vline(-1);
  graph.vline(3);
  graph.curve(threePieces, { samples: 900 });
  for (const { from, to } of parts) heavyCurve(graph, threePieces, from, to, { strokeWidth: HEAVY_STROKE });
  for (const { from, to, ...ends } of parts) axisStretch(graph, from, to, { ...ends, strokeWidth: HEAVY_STROKE });
  return graph;
}

export const FIGURES = {
  // ---- lesson 1: a fraction with a linear numerator and a linear denominator ----
  'rational-graphs-linear': () => {
    const graph = picture({ xmin: -4, xmax: 7, ymin: -6, ymax: 8 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 2, skipY: [-6] });
    graph.vline(1);
    graph.hline(2);
    graph.curve(linearOverLinear, { from: -4, to: 7 });
    graph.point(-1, 0, { label: '(-1, 0)', dx: -10, dy: 38, anchor: 'end' });
    graph.point(0, -2, { label: '(0, -2)', dx: -14, dy: 46, anchor: 'end' });
    graph.text(1.2, -4.6, 'x = 1', { anchor: 'start' });
    graph.text(-3.9, 2.6, 'y = 2', { anchor: 'start' });
    return graph.svg({
      id: 'rational-graphs-linear',
      title: 'The curve y equals (2x plus 2) over (x minus 1), with its asymptotes x equal to 1 and y equal to 2 and the two points where it meets the axes',
      desc: 'A graph with x from minus 4 to 7 and y from minus 6 to 8. A dashed vertical line at x equal to 1 and a dashed horizontal line at y equal to 2 cross near the middle. The curve has two branches. The left branch starts just below the horizontal line on the far left, falls across the x-axis at the dot at minus 1, 0, carries on falling through the dot at 0, minus 2 and plunges downwards beside the vertical line. The right branch comes down from a great height beside the vertical line and flattens out just above the horizontal line as x grows.',
    });
  },
  // ---- lesson 1: the same shape of fraction, with its branches in the other two corners ----
  'rational-graphs-linear-other': () => {
    const graph = picture({ xmin: -6, xmax: 6, ymin: -8, ymax: 8 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 2, skipY: [-8] });
    graph.vline(-1);
    graph.hline(2);
    graph.curve(linearOverLinearOther, { from: -6, to: 6 });
    graph.point(2, 0, { label: '(2, 0)', dx: 12, dy: 40 });
    graph.point(0, -4, { label: '(0, -4)', dx: 16, dy: 26 });
    graph.text(-1.15, -5.5, 'x = -1', { anchor: 'end' });
    graph.text(5.9, 3.0, 'y = 2', { anchor: 'end' });
    return graph.svg({
      id: 'rational-graphs-linear-other',
      title: 'The curve y equals (2x minus 4) over (x plus 1), with its asymptotes x equal to minus 1 and y equal to 2 and the two points where it meets the axes',
      desc: 'A graph with x from minus 6 to 6 and y from minus 8 to 8. A dashed vertical line at x equal to minus 1 and a dashed horizontal line at y equal to 2 cross in the upper left of the picture. The curve has two branches. The upper left branch lies above the horizontal line and to the left of the vertical line, and climbs steeply beside the vertical line. The lower right branch comes up from far below beside the vertical line, passes through the dot at 0, minus 4, crosses the x-axis at the dot at 2, 0 and flattens out just below the horizontal line.',
    });
  },
  // ---- lesson 1, question: what is the number in front of x in the numerator? (nothing in the picture says) ----
  'rational-graphs-which-numbers': () => {
    const graph = picture({ xmin: -8, xmax: 6, ymin: -8, ymax: 10 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 2, ystep: 4, skipY: [-8] });
    graph.vline(-2);
    graph.hline(4);
    graph.curve(questionLinear, { from: -8, to: 6 });
    return graph.svg({
      id: 'rational-graphs-which-numbers',
      title: 'A curve with two branches and two dashed lines that the branches get closer and closer to, one vertical and one horizontal',
      desc: 'A graph with x from minus 8 to 6 and y from minus 8 to 10. A dashed vertical line and a dashed horizontal line cross in the upper left part of the picture. One branch of the curve is above the horizontal line and to the left of the vertical line, and climbs steeply beside the vertical line. The other branch is below the horizontal line and to the right of the vertical line. It comes up from far below beside the vertical line, crosses the y-axis below the x-axis, crosses the x-axis, and flattens out below the horizontal line.',
    });
  },
  // ---- lesson 2: two vertical asymptotes, three pieces, and a crossing of the horizontal asymptote ----
  'rational-graphs-three-pieces': () => {
    const graph = picture({ xmin: -4, xmax: 8, ymin: -6, ymax: 6 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 2, skipY: [-6] });
    graph.vline(-1);
    graph.vline(3);
    graph.hline(1);
    graph.curve(threePieces, { from: -4, to: 8, samples: 900 });
    graph.point(1, 0);
    graph.point(5, 0, { label: '(5, 0)', dx: 8, dy: 40 });
    graph.point(0, -5 / 3);
    graph.point(2, 1, { label: '(2, 1)', dx: -10, dy: -14, anchor: 'end', cls: 'small' });
    graph.text(-1.15, -5.2, 'x = -1', { anchor: 'end' });
    graph.text(3.15, 5.0, 'x = 3', { anchor: 'start' });
    graph.text(7.9, 1.6, 'y = 1', { anchor: 'end' });
    return graph.svg({
      id: 'rational-graphs-three-pieces',
      title: 'The curve y equals (x minus 1)(x minus 5) over (x plus 1)(x minus 3), with asymptotes x equal to minus 1, x equal to 3 and y equal to 1, and the points where it meets the axes and the horizontal asymptote',
      desc: 'A graph with x from minus 4 to 8 and y from minus 6 to 6. Two dashed vertical lines, at x equal to minus 1 and x equal to 3, and a dashed horizontal line at y equal to 1. The curve has three pieces. The left piece lies above the horizontal line and shoots upwards beside the first vertical line. The middle piece comes up from far below beside the first vertical line, passes through the dot at 0, minus 5 over 3, crosses the x-axis at the dot at 1, 0, crosses the horizontal line at the dot at 2, 1 and shoots upwards beside the second vertical line. The right piece comes up from far below beside the second vertical line, crosses the x-axis at the dot at 5, 0 and flattens out just below the horizontal line.',
    });
  },
  // ---- lesson 2: a squared factor in the denominator, so both sides go up ----
  'rational-graphs-squared-denominator': () => {
    const graph = plane({ width: 540, height: 470, left: 56, right: 40, top: 48, bottom: 62, xmin: -6, xmax: 8, ymin: -1, ymax: 5, xstep: 1, ystep: 1, tickLabels: false });
    numbersAtEdges(graph, { xstep: 2, ystep: 1 });
    graph.vline(2);
    graph.curve(squaredDenominator, { samples: 900 });
    graph.point(-1, 0, { label: '(-1, 0)', dx: 8, dy: 44, anchor: 'end' });
    graph.point(0, squaredDenominator(0), { label: '(0, 1/4)', dx: -10, dy: -24, anchor: 'end' });
    graph.text(2.25, -0.78, 'x = 2', { anchor: 'start' });
    return graph.svg({
      id: 'rational-graphs-squared-denominator',
      title: 'The curve y equals (x plus 1) over (x minus 2) squared, which goes up on both sides of its asymptote x equals 2',
      desc: 'A graph with x from minus 6 to 8 and y from minus 1 to 5. A dashed vertical line at x equals 2. The left piece starts just below the x-axis on the far left, crosses the axis at the dot at minus 1, 0, passes the dot at 0, one quarter and climbs beside the dashed line. The right piece comes down from a great height on the other side of the dashed line and gets closer and closer to the x-axis.',
    });
  },
  // ---- lesson 2: a squared factor in the numerator, so the curve touches the axis ----
  'rational-graphs-squared-numerator': () => {
    const graph = plane({ width: 540, height: 650, left: 56, right: 40, top: 48, bottom: 62, xmin: -3.5, xmax: 3.5, ymin: -4, ymax: 5, xstep: 1, ystep: 1, tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.vline(-2);
    graph.vline(2);
    graph.hline(1);
    graph.curve(squaredNumerator, { samples: 900 });
    graph.point(0, 0);
    graph.note(graph.X(0) + 9, graph.Y(0.5) + 9, 'touches');
    graph.text(-1.88, 4.3, 'x = -2', { anchor: 'start' });
    graph.text(1.88, 3.4, 'x = 2', { anchor: 'end' });
    graph.text(-3.4, 0.34, 'y = 1', { anchor: 'start' });
    return graph.svg({
      id: 'rational-graphs-squared-numerator',
      title: 'The curve y equals x squared over (x squared minus 4), in three pieces, with its middle piece touching the x-axis at the origin',
      desc: 'A graph with x from minus 3.5 to 3.5 and y from minus 4 to 5. Two dashed vertical lines at x equals minus 2 and x equals 2, and a dashed horizontal line at y equals 1. The left and right pieces lie above the horizontal line and climb beside the vertical lines. The middle piece comes up from far below, touches the x-axis at the dot at the origin, which is labelled touches, and goes down again.',
    });
  },
  // ---- lesson 2: a common factor cancelled, so one point is missing ----
  'rational-graphs-hole': () => {
    const graph = picture({ xmin: -6, xmax: 6, ymin: -2, ymax: 3 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 1, ystep: 1, skipY: [-2] });
    graph.vline(-2);
    graph.hline(1);
    graph.curve(withHole, { from: -6, to: 6 });
    graph.point(2, 0.75, { open: true });
    graph.text(2.18, 0.3, '(2, 3/4)', { anchor: 'start' });
    graph.text(-2.15, -1.5, 'x = -2', { anchor: 'end' });
    graph.text(5.9, 1.4, 'y = 1', { anchor: 'end' });
    return graph.svg({
      id: 'rational-graphs-hole',
      title: 'The curve y equals (x plus 1) over (x plus 2), with an open circle at the point where x equals 2 to show that the point is missing',
      desc: 'A graph with x from minus 6 to 6 and y from minus 2 to 3. A dashed vertical line at x equal to minus 2 and a dashed horizontal line at y equal to 1. The curve has two branches. The left branch lies above the horizontal line and climbs beside the vertical line. The right branch comes up from far below beside the vertical line, crosses the x-axis at x equal to minus 1, crosses the y-axis at one half and creeps up towards the horizontal line. On the right branch, at x equal to 2, there is an open circle at the height three quarters: the curve has no point there.',
    });
  },
  // ---- lesson 2: a denominator that is never zero, so one unbroken piece ----
  'rational-graphs-unbroken': () => {
    const graph = plane({ width: 540, height: 470, left: 56, right: 40, top: 48, bottom: 62, xmin: -8, xmax: 8, ymin: -3, ymax: 3, xstep: 1, ystep: 1, tickLabels: false });
    numbersAtEdges(graph, { xstep: 2, ystep: 1 });
    graph.hline(2);
    graph.curve(neverZeroDenominator);
    graph.point(-2, 0, { label: '(-2, 0)', dx: -10, dy: 44, anchor: 'end' });
    graph.point(2, 0, { label: '(2, 0)', dx: 10, dy: 44 });
    graph.point(0, neverZeroDenominator(0), { label: '(0, -2)', dx: 14, dy: 32 });
    graph.text(-7.8, 2.25, 'y = 2', { anchor: 'start' });
    return graph.svg({
      id: 'rational-graphs-unbroken',
      title: 'The curve y equals (2 x squared minus 8) over (x squared plus 4), one unbroken piece below the line y equals 2',
      desc: 'A graph with x from minus 8 to 8 and y from minus 3 to 3. A dashed horizontal line at y equals 2. The curve is a shallow bowl in one piece. It comes down from just below the dashed line on the far left, crosses the x-axis at the dot at minus 2, 0, reaches its lowest point at the dot at 0, minus 2, rises through the dot at 2, 0 and gets closer to the dashed line from below on the far right.',
    });
  },
  // ---- lesson 3: an oblique asymptote ----
  'rational-graphs-oblique': () => {
    const graph = picture({ xmin: -5, xmax: 9, ymin: -8, ymax: 12 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 2, ystep: 4, skipY: [-8] });
    graph.vline(3);
    graph.line(-5, -3, 9, 11, { cls: 'guide' });
    graph.curve(obliqueCurve, { from: -5, to: 9, samples: 900 });
    graph.point(-1, 0);
    graph.point(2, 0);
    graph.point(0, 2 / 3);
    graph.text(3.2, -5.5, 'x = 3', { anchor: 'start' });
    graph.text(5.4, 4.6, 'y = x + 2', { anchor: 'start' });
    return graph.svg({
      id: 'rational-graphs-oblique',
      title: 'The curve y equals (x squared minus x minus 2) over (x minus 3), with the vertical asymptote x equal to 3 and the sloping asymptote y equal to x plus 2',
      desc: 'A graph with x from minus 5 to 9 and y from minus 8 to 12. A dashed vertical line at x equal to 3 and a dashed sloping line y equal to x plus 2, rising from the lower left to the upper right. The curve has two pieces. The left piece runs just below the sloping line on the far left, crosses the x-axis at the dots at minus 1, 0 and 2, 0, and plunges downwards beside the vertical line. The right piece comes down from a great height beside the vertical line and then runs just above the sloping line, climbing to the upper right.',
    });
  },
  // ---- lesson 3: a curve that crosses its own oblique asymptote ----
  'rational-graphs-oblique-crossing': () => {
    const graph = picture({ xmin: -6, xmax: 6, ymin: -8, ymax: 8 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 2, skipY: [-8] });
    graph.vline(-2);
    graph.vline(2);
    graph.line(-6, -6, 6, 6, { cls: 'guide' });
    graph.curve(obliqueCrossing, { from: -6, to: 6, samples: 900 });
    graph.point(0, 0);
    graph.text(-2.15, 7.0, 'x = -2', { anchor: 'end' });
    graph.text(2.15, -7.2, 'x = 2', { anchor: 'start' });
    graph.text(4.2, 2.0, 'y = x', { anchor: 'start' });
    return graph.svg({
      id: 'rational-graphs-oblique-crossing',
      title: 'The curve y equals x cubed over (x squared minus 4), with the vertical asymptotes x equal to minus 2 and x equal to 2, and the sloping asymptote y equal to x',
      desc: 'A graph with x from minus 6 to 6 and y from minus 8 to 8. Two dashed vertical lines at x equal to minus 2 and x equal to 2, and a dashed sloping line y equal to x through the origin. The curve has three pieces. The left piece lies just below the sloping line on the far left and plunges downwards beside the first vertical line. The middle piece comes down from a great height beside the first vertical line, passes through the dot at the origin, where it crosses the sloping line, and plunges downwards beside the second vertical line. The right piece comes down from a great height beside the second vertical line and then runs just above the sloping line.',
    });
  },
  // ---- lesson 4: the lines y = 4 and y = -4 touch the curve at its turning points ----
  'rational-graphs-range': () => {
    const graph = picture({ xmin: -5, xmax: 7, ymin: -10, ymax: 10 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 4, skipY: [-10] });
    graph.vline(1);
    graph.hline(4);
    graph.hline(-4);
    graph.curve(rangeCurve, { from: -5, to: 7, samples: 900 });
    graph.point(3, 4, { label: '(3, 4)', dx: 0, dy: 40, anchor: 'middle' });
    graph.point(-1, -4, { label: '(-1, -4)', dx: -6, dy: -18, anchor: 'end' });
    graph.text(1.15, -8.6, 'x = 1', { anchor: 'start' });
    graph.text(-4.9, 4.8, 'y = 4', { anchor: 'start' });
    graph.text(6.9, -6.3, 'y = -4', { anchor: 'end' });
    return graph.svg({
      id: 'rational-graphs-range',
      title: 'The curve y equals (x squared minus 2x plus 5) over (x minus 1), with the horizontal lines y equal to 4 and y equal to minus 4 touching its two turning points',
      desc: 'A graph with x from minus 5 to 7 and y from minus 10 to 10. A dashed vertical line at x equal to 1 and two dashed horizontal lines, at y equal to 4 and y equal to minus 4. The curve has two pieces. The left piece rises from the lower left to a highest point at the dot at minus 1, minus 4, where the lower horizontal line just touches it, and then plunges downwards beside the vertical line. The right piece comes down from a great height beside the vertical line to a lowest point at the dot at 3, 4, where the upper horizontal line just touches it, and then climbs towards the upper right. Between the two horizontal lines there is no curve at all.',
    });
  },
  // ---- lesson 5: the parts of the lesson 2 curve on or above the axis ----
  'rational-graphs-above-axis': () => {
    const graph = threePiecesWithParts(ON_OR_ABOVE_AXIS);
    for (const [x, dx, anchor] of [[-1, -12, 'end'], [1, 12, 'start'], [3, -10, 'end'], [5, 12, 'start']]) graph.note(graph.X(x) + dx, graph.Y(0) + 42, String(x), { anchor });
    graph.note(graph.X(2), 516, 'heavy: on or above the x-axis', { anchor: 'middle' });
    return graph.svg({
      id: 'rational-graphs-above-axis',
      title: 'The curve y equals (x minus 1)(x minus 5) over (x plus 1)(x minus 3), with the parts on or above the x-axis drawn heavy',
      desc: 'A graph with x from minus 4 to 8 and y from minus 6 to 6, with dashed vertical lines at x equals minus 1 and x equals 3. The curve has three pieces. The parts on or above the x-axis are drawn heavy, and so are the matching stretches of the axis: everything to the left of minus 1, from 1 to 3, and from 5 to the right. There are open circles at minus 1 and 3, which are left out, and solid dots at 1 and 5, which are included.',
    });
  },
  // ---- lesson 5: the parts of the same curve above the line y = 1 ----
  'rational-graphs-above-one': () => {
    const graph = threePiecesWithParts(ABOVE_ONE);
    graph.line(EDGE.xmin, 1, EDGE.xmax, 1, { cls: 'curve-b' });
    graph.line(2, 0, 2, 1, { cls: 'guide' });
    graph.point(2, 1, { open: true });
    for (const [x, dx, anchor] of [[-1, -12, 'end'], [2, -4, 'end'], [3, -9, 'end']]) graph.note(graph.X(x) + dx, graph.Y(0) + 42, String(x), { anchor });
    graph.text(7.9, 1.6, 'y = 1', { anchor: 'end' });
    graph.note(graph.X(2), 516, 'heavy: above the line y = 1', { anchor: 'middle' });
    return graph.svg({
      id: 'rational-graphs-above-one',
      title: 'The same curve with the line y equals 1, and the parts of the curve above that line drawn heavy',
      desc: 'A graph with x from minus 4 to 8 and y from minus 6 to 6, with dashed vertical lines at x equals minus 1 and x equals 3 and a dashed horizontal line at y equals 1. The whole left piece of the curve is above the line. The middle piece crosses the line at the open circle at 2, 1 and is above it from there on. The right piece is below the line. The parts above the line are drawn heavy, and so are the matching stretches of the x-axis: everything to the left of minus 1, and from 2 to 3. There are open circles at minus 1, 2 and 3, because none of them is included.',
    });
  },
  // ---- lesson 5, question: where is the curve above the line? (nothing in the picture says) ----
  'rational-graphs-which-region': () => {
    const graph = picture({ xmin: -6, xmax: 9, ymin: -2, ymax: 2 }, { xstep: 1, ystep: 1 });
    // every other number along the x-axis, and 1 too: the curve meets the line above it
    edgeNumbers(graph, { xstep: 1, ystep: 1, skipX: [-5, -3, -1], skipY: [-2] });
    graph.hline(1);
    graph.curve(bellCurve, { from: -6, to: 9, samples: 600 });
    graph.text(-5.9, 1.25, 'y = 1', { anchor: 'start' });
    graph.text(8.9, -0.6, 'y = 5x/(x^2+4)', { anchor: 'end' });
    return graph.svg({
      id: 'rational-graphs-which-region',
      title: 'The curve y equals 5x over (x squared plus 4) and the horizontal line y equal to 1',
      desc: 'A graph with x from minus 6 to 9 and y from minus 2 to 2. A smooth curve comes in just below the x-axis on the far left, dips to a lowest point, rises through the origin to a highest point, and then falls back towards the x-axis on the far right without touching it. A dashed horizontal line runs across the picture at height 1.',
    });
  },
};
