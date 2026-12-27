// Figures for the Further Pure "Further inequalities" page (src/pages/courses/further-pure/rational-inequalities.html).
//
// Every curve is drawn from its own function, and test-unit/further-rational-inequalities.test.mjs checks the picture against that
// function and the marked points against the equations. All but one are lesson pictures and may give the numbers; "which-region"
// belongs to a question, so its title and description never say where the curve and the line meet or which parts are the answer.
//   1. y = (x + 1)(x - 2)(x - 4), with its three roots marked: the curve is above the axis for -1 < x < 2 and for x > 4.
//   2. y = 6/(x - 1) and y = x, with the asymptote x = 1 and the two points where they meet, (-2, -2) and (3, 3).
//   3. (question figure) y = 4/x and y = 5 - x.
//   4. The sign diagram of (x + 1)(x - 2)(x - 4), and 5. of (x + 2)(x - 3)/(x(x - 1)): every sign in them is worked out from the
//      factor's own function, never typed.
import { plane } from '../../alevel/figure-lib.mjs';
import { axisStretch, numbersAtEdges, ticksWithout, withoutEmptyText, yNameBesideAxis } from '../graph-marks.mjs';

/** The factors of the two sign diagrams, in the order of their rows. `isInDenominator` factors make an undefined value. */
export const PRODUCT_FACTORS = [
  { name: 'x + 1', value: (x) => x + 1, root: -1 },
  { name: 'x - 2', value: (x) => x - 2, root: 2 },
  { name: 'x - 4', value: (x) => x - 4, root: 4 },
];
export const FRACTION_FACTORS = [
  { name: 'x + 2', value: (x) => x + 2, root: -2 },
  { name: 'x', value: (x) => x, root: 0, isInDenominator: true },
  { name: 'x - 1', value: (x) => x - 1, root: 1, isInDenominator: true },
  { name: 'x - 3', value: (x) => x - 3, root: 3 },
];

/** A value of x inside each gap that the sorted critical values make, from the left-hand end to the right-hand end. */
export const gapTestValues = (criticalValues) => [
  criticalValues[0] - 1,
  ...criticalValues.slice(1).map((value, index) => (criticalValues[index] + value) / 2),
  criticalValues.at(-1) + 1,
];

const signText = (value) => (value > 0 ? '+' : '\u2212');

/** A sign diagram: a row of signs for each factor, a last row for the whole expression, and the critical values on a number line. */
function signDiagram({ factors, wholeName, id, title, desc }) {
  const criticalValues = factors.map((factor) => factor.root).sort((first, second) => first - second);
  const testValues = gapTestValues(criticalValues);
  const rowCount = factors.length + 1;
  const diagram = plane({
    xmin: 0, xmax: testValues.length, ymin: 0, ymax: rowCount, height: 90 + rowCount * 48, left: 150, right: 40, top: 16, bottom: 62,
    grid: false, axes: false, ticks: false,
  });
  criticalValues.forEach((_, index) => diagram.vline(index + 1));
  const drawRow = (height, name, valueAt, cls) => {
    diagram.text(0, height, name, { anchor: 'end', dx: -18, dy: 8, cls });
    testValues.forEach((x, gap) => diagram.text(gap + 0.5, height, signText(valueAt(x)), { dy: 8, cls }));
  };
  factors.forEach((factor, index) => drawRow(rowCount - index - 0.5, factor.name, factor.value, ''));
  // a product and a quotient of the same factors have the same sign, so the last row multiplies them all
  drawRow(0.5, wholeName, (x) => factors.reduce((total, factor) => total * factor.value(x), 1), 'alt');
  diagram.line(0, 1, testValues.length, 1);
  diagram.line(0, 0, testValues.length, 0, { cls: 'axis' });
  criticalValues.forEach((value, index) => {
    diagram.point(index + 1, 0, { open: factors.some((factor) => factor.root === value && factor.isInDenominator) });
    diagram.text(index + 1, 0, String(value), { dy: 40 });
  });
  diagram.text(testValues.length, 0, 'x', { anchor: 'start', dx: 14, dy: 8 });
  return diagram.svg({ id, title, desc });
}

/** The cubic of lesson 1. */
export const cubicCurve = (x) => (x + 1) * (x - 2) * (x - 4);
/** The two graphs of lesson 4, the hyperbola and the line it is compared with. */
export const hyperbolaSix = (x) => 6 / (x - 1);
export const lineThroughOrigin = (x) => x;
/** The question figure: the hyperbola y = 4/x and the line y = 5 - x. */
export const hyperbolaFour = (x) => 4 / x;
export const lineFiveMinus = (x) => 5 - x;

/** Lesson 4: the cubic and the line that touch at x = -1 and cross at x = 2, and the curve that is at least 1 for 2 < x <= 4. */
export const cubeCurve = (x) => x * x * x;
export const touchingLine = (x) => 3 * x + 2;
export const hyperbolaTwo = (x) => 2 / (x - 2);

export const FIGURES = {
  // ---- lesson 1 and lesson 3: the two sign diagrams ----
  'rational-inequalities-sign-diagram-product': () => signDiagram({
    factors: PRODUCT_FACTORS,
    wholeName: 'product',
    id: 'rational-inequalities-sign-diagram-product',
    title: 'A sign diagram for (x plus 1)(x minus 2)(x minus 4), with the critical values minus 1, 2 and 4 on a number line',
    desc: 'A table of signs above a number line. The critical values minus 1, 2 and 4 are marked with solid dots and cut the line into four gaps. Reading each row from left to right: x plus 1 is negative, positive, positive, positive. x minus 2 is negative, negative, positive, positive. x minus 4 is negative, negative, negative, positive. The last row, the product, is negative, positive, negative, positive.',
  }),
  // ---- lesson 1: the sign of a cubic is read from where the curve is above and below the axis ----
  'rational-inequalities-cubic': () => {
    // The three roots are named by their point labels, so their tick numbers (and the 8 the curve passes through) are left out;
    // each point label sits on the side of the axis the curve does not visit.
    const graph = plane({
      xmin: -2, xmax: 5, ymin: -8, ymax: 12, xstep: 1, ystep: 4, xlabel: 'x', ylabel: 'y',
      xtickFormat: (x) => ([-1, 2, 4].includes(x) ? '' : String(x)),
      ytickFormat: (y) => (y === 8 ? '' : String(y)),
    });
    graph.curve(cubicCurve, { from: -2, to: 5 });
    graph.point(-1, 0, { label: '(-1, 0)', dx: -10, dy: -14, anchor: 'end' });
    graph.point(2, 0, { label: '(2, 0)', dx: 10, dy: -14 });
    graph.point(4, 0, { label: '(4, 0)', dx: -10, dy: -14, anchor: 'end' });
    return yNameBesideAxis(graph.svg({
      id: 'rational-inequalities-cubic',
      title: 'The curve y equals (x plus 1)(x minus 2)(x minus 4), crossing the x-axis at x equal to minus 1, 2 and 4',
      desc: 'A graph with x from minus 2 to 5 and y from minus 8 to 12. A smooth curve comes up from the bottom left, crosses the x-axis at the dot at minus 1, 0, rises to a small peak above the axis, comes down and crosses the axis at the dot at 2, 0, dips to a small trough below the axis, and then rises and crosses the axis for the last time at the dot at 4, 0. The curve is above the axis between minus 1 and 2 and to the right of 4, and below it to the left of minus 1 and between 2 and 4.',
    }));
  },
  'rational-inequalities-sign-diagram-fraction': () => signDiagram({
    factors: FRACTION_FACTORS,
    wholeName: 'fraction',
    id: 'rational-inequalities-sign-diagram-fraction',
    title: 'A sign diagram for (x plus 2)(x minus 3) over x(x minus 1), with the critical values minus 2, 0, 1 and 3 on a number line',
    desc: 'A table of signs above a number line. The critical values minus 2 and 3 are marked with solid dots, and 0 and 1 with open circles. They cut the line into five gaps. Reading each row from left to right: x plus 2 is negative, then positive four times. x is negative twice, then positive three times. x minus 1 is negative three times, then positive twice. x minus 3 is negative four times, then positive. The last row, the fraction, is positive, negative, positive, negative, positive.',
  }),
  // ---- lesson 4: a hyperbola above a line ----
  'rational-inequalities-above-line': () => {
    // The curve runs through the usual tick-number positions, so the numbers are placed here, where nothing crosses them:
    // x numbers just above the axis (the left piece is below it), y numbers beside the axis on the side the curve never visits.
    const graph = plane({ xmin: -5, xmax: 6, ymin: -6, ymax: 8, xstep: 1, ystep: 2, xlabel: 'x', ylabel: 'y', tickLabels: false });
    for (const y of [2, 4, 6]) graph.text(-0.2, y - 0.25, String(y), { cls: 'small', anchor: 'end' });
    for (const y of [-2, -4]) graph.text(0.2, y - 0.25, String(y), { cls: 'small', anchor: 'start' });
    for (const x of [-5, -4, -3, -2, -1, 2, 3, 4]) graph.text(x, 0.7, String(x), { cls: 'small', dx: { 2: 8, 4: -14 }[x] ?? 0 }); // 2 and 4 stand clear of the line and the curve
    graph.vline(1);
    graph.curve(hyperbolaSix, { from: -5, to: 6 });
    graph.curve(lineThroughOrigin, { cls: 'curve-b', from: -5, to: 6 });
    graph.point(-2, -2);
    graph.point(3, 3);
    graph.text(1.15, -5.2, 'x=1', { anchor: 'start' });
    graph.text(4.6, 3.2, 'y = x', { anchor: 'start' });
    return graph.svg({
      id: 'rational-inequalities-above-line',
      title: 'The curve y equals 6 over (x minus 1) and the line y equals x, with the vertical asymptote x equal to 1 and the two points where they meet',
      desc: 'A graph with x from minus 5 to 6 and y from minus 6 to 8. A dashed vertical line at x equal to 1 is an asymptote. The curve has two pieces. The left piece lies below the axis to the left of the asymptote and flattens towards the axis as x goes to minus infinity. The right piece comes down from a great height beside the asymptote and then flattens towards the axis. The straight dashed line y equals x rises from bottom left to top right. It meets the left piece of the curve at the dot at minus 2, minus 2, and meets the right piece at the dot at 3, 3. The curve is above the line to the left of minus 2 and between the asymptote and 3, and below it everywhere else.',
    });
  },
  // ---- lesson 4: a curve that touches a line at one point and crosses it at another ----
  'rational-inequalities-touch-and-cross': () => {
    const graph = plane({ width: 540, height: 570, left: 20, right: 150, top: 48, bottom: 58, xmin: -2.4, xmax: 2.8, ymin: -8, ymax: 12, xstep: 1, ystep: 2, tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 100, skipY: [0] });
    graph.curve(cubeCurve);
    graph.straight(3, 2, { cls: 'curve-b' });
    graph.point(-1, cubeCurve(-1));
    graph.point(2, cubeCurve(2));
    graph.note(graph.X(-1) - 4, graph.Y(2.5), 'touches', { anchor: 'end' });
    graph.note(graph.X(-1) - 4, graph.Y(0.85), '(-1, -1)', { anchor: 'end' });
    graph.note(graph.X(2) - 20, graph.Y(10.2), 'crosses', { anchor: 'end' });
    graph.note(graph.X(2) - 20, graph.Y(8.5), '(2, 8)', { anchor: 'end' });
    graph.note(graph.X(2.8) + 8, graph.Y(touchingLine(2.8)) + 9, 'y = 3x + 2');
    graph.note(graph.X(1.55), graph.Y(1.6), 'y = x^3');
    return graph.svg({
      id: 'rational-inequalities-touch-and-cross',
      title: 'The curve y equals x cubed and the line y equals 3x plus 2, which touch at minus 1, minus 1 and cross at 2, 8',
      desc: 'A graph with x from minus 2.4 to 2.8 and y from minus 8 to 12. The solid curve y equals x cubed comes up from the lower left, below the dashed straight line y equals 3x plus 2. It touches the line at the dot at minus 1, minus 1 and stays below it on both sides. Further right it meets the line again at the dot at 2, 8, crosses it and climbs above it.',
    });
  },
  // ---- lesson 4: the part of a hyperbola on or above a horizontal line ----
  'rational-inequalities-at-least-one': () => {
    const graph = plane({ width: 540, height: 490, left: 56, right: 40, top: 48, bottom: 62, xmin: -3, xmax: 8, ymin: -4, ymax: 5, xstep: 1, ystep: 1, tickLabels: false });
    numbersAtEdges(graph, { xstep: 2, ystep: 2 });
    graph.vline(2);
    graph.hline(1, { cls: 'curve-b' });
    graph.curve(hyperbolaTwo, { samples: 900 });
    graph.line(4, 0, 4, 1, { cls: 'guide' });
    axisStretch(graph, 2, 4, { fromEnd: 'left out', toEnd: 'included' });
    graph.point(4, 1, { label: '(4, 1)', dx: 6, dy: -18 });
    graph.text(2.25, -3.5, 'x = 2', { anchor: 'start' });
    graph.text(-2.8, 1.35, 'y = 1', { anchor: 'start' });
    graph.text(2.3, -1.25, '2 < x \u2264 4', { anchor: 'start' });
    graph.text(3.0, 3.2, 'y = 2/(x - 2)', { anchor: 'start' });
    return graph.svg({
      id: 'rational-inequalities-at-least-one',
      title: 'The curve y equals 2 over (x minus 2) and the line y equals 1, with the part of the x-axis where the curve is on or above the line marked',
      desc: 'A graph with x from minus 3 to 8 and y from minus 4 to 5. A dashed vertical line at x equals 2 is the asymptote. The left piece of the curve is below the x-axis. The right piece comes down from a great height beside the asymptote and meets the dashed horizontal line y equals 1 at the dot at 4, 1, then goes below it. The stretch of the x-axis from 2 to 4 is drawn heavy, with an open circle at 2 and a solid dot at 4, and is labelled 2 is less than x, which is less than or equal to 4.',
    });
  },
  // ---- lesson 4, question: which parts of the curve are above the line? (nothing in the picture says) ----
  'rational-inequalities-which-region': () => {
    // The curve and the line run through a few of the tick numbers, so those (-3, -2, 6 and 7 on the x-axis, -2 and 6 on the y-axis) are left out.
    const graph = plane({
      xmin: -3, xmax: 7, ymin: -6, ymax: 8, xstep: 1, ystep: 2, xlabel: 'x', ylabel: 'y',
      xtickFormat: (x) => ([-3, -2, 6, 7].includes(x) ? '' : String(x)),
      ytickFormat: ticksWithout(-6, -2, 6),
    });
    graph.curve(hyperbolaFour, { from: -3, to: 7 });
    graph.curve(lineFiveMinus, { cls: 'curve-b', from: -3, to: 7 });
    graph.text(4.8, 1.4, 'y = 4/x', { anchor: 'start' });
    graph.text(-2.95, 2.6, 'y = 5 - x', { anchor: 'start' });
    const picture = graph.svg({
      id: 'rational-inequalities-which-region',
      title: 'The curve y equals 4 over x and the straight line y equals 5 minus x',
      desc: 'A graph with x from minus 3 to 7 and y from minus 6 to 8. The solid curve has two pieces, one in the top right of the picture and one in the bottom left, with the axes as their guide lines. The dashed straight line slopes down from the top left to the bottom right. It crosses the top right piece of the curve twice and never meets the bottom left piece.',
    });
    return yNameBesideAxis(withoutEmptyText(picture));
  },
};
