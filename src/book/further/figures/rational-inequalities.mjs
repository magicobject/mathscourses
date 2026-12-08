// Figures for the Further Pure "Further inequalities" page (src/pages/courses/further-pure/rational-inequalities.html).
//
// Every curve is drawn from its own function, and test-unit/further-rational-inequalities.test.mjs checks the picture against that
// function and the marked points against the equations. The first two are lesson pictures and may give the numbers; the third belongs
// to a question, so its title and description never say where the curve and the line meet or which parts are the answer.
//   1. y = (x + 1)(x - 2)(x - 4), with its three roots marked: the curve is above the axis for -1 < x < 2 and for x > 4.
//   2. y = 6/(x - 1) and y = x, with the asymptote x = 1 and the two points where they meet, (-2, -2) and (3, 3).
//   3. (question figure) y = 4/x and y = 5 - x.
import { plane } from '../../alevel/figure-lib.mjs';

/** The cubic of lesson 1. */
export const cubicCurve = (x) => (x + 1) * (x - 2) * (x - 4);
/** The two graphs of lesson 4, the hyperbola and the line it is compared with. */
export const hyperbolaSix = (x) => 6 / (x - 1);
export const lineThroughOrigin = (x) => x;
/** The question figure: the hyperbola y = 4/x and the line y = 5 - x. */
export const hyperbolaFour = (x) => 4 / x;
export const lineFiveMinus = (x) => 5 - x;

export const FIGURES = {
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
    return graph.svg({
      id: 'rational-inequalities-cubic',
      title: 'The curve y equals (x plus 1)(x minus 2)(x minus 4), crossing the x-axis at x equal to minus 1, 2 and 4',
      desc: 'A graph with x from minus 2 to 5 and y from minus 8 to 12. A smooth curve comes up from the bottom left, crosses the x-axis at the dot at minus 1, 0, rises to a small peak above the axis, comes down and crosses the axis at the dot at 2, 0, dips to a small trough below the axis, and then rises and crosses the axis for the last time at the dot at 4, 0. The curve is above the axis between minus 1 and 2 and to the right of 4, and below it to the left of minus 1 and between 2 and 4.',
    });
  },
  // ---- lesson 4: a hyperbola above a line ----
  'rational-inequalities-above-line': () => {
    // The curve runs through the usual tick-number positions, so the numbers are placed here, where nothing crosses them:
    // x numbers just above the axis (the left piece is below it), y numbers beside the axis on the side the curve never visits.
    const graph = plane({ xmin: -5, xmax: 6, ymin: -6, ymax: 8, xstep: 1, ystep: 2, xlabel: 'x', ylabel: 'y', tickLabels: false });
    for (const x of [-5, -4, -3, -2, -1, 2, 3, 4, 5]) graph.text(x, 0.55, String(x), { cls: 'small' });
    for (const y of [2, 4, 6]) graph.text(-0.2, y - 0.25, String(y), { cls: 'small', anchor: 'end' });
    for (const y of [-2, -4]) graph.text(0.2, y - 0.25, String(y), { cls: 'small', anchor: 'start' });
    graph.vline(1);
    graph.curve(hyperbolaSix, { from: -5, to: 6 });
    graph.curve(lineThroughOrigin, { cls: 'curve-b', from: -5, to: 6 });
    graph.point(-2, -2);
    graph.point(3, 3);
    graph.text(0.85, 6.9, 'x=1', { anchor: 'end' });
    graph.text(4.6, 3.2, 'y = x', { anchor: 'start' });
    return graph.svg({
      id: 'rational-inequalities-above-line',
      title: 'The curve y equals 6 over (x minus 1) and the line y equals x, with the vertical asymptote x equal to 1 and the two points where they meet',
      desc: 'A graph with x from minus 5 to 6 and y from minus 6 to 8. A dashed vertical line at x equal to 1 is an asymptote. The curve has two pieces. The left piece lies below the axis to the left of the asymptote and flattens towards the axis as x goes to minus infinity. The right piece comes down from a great height beside the asymptote and then flattens towards the axis. The straight dashed line y equals x rises from bottom left to top right. It meets the left piece of the curve at the dot at minus 2, minus 2, and meets the right piece at the dot at 3, 3. The curve is above the line to the left of minus 2 and between the asymptote and 3, and below it everywhere else.',
    });
  },
  // ---- lesson 4, question: which parts of the curve are above the line? (nothing in the picture says) ----
  'rational-inequalities-which-region': () => {
    // The curve and the line run through a few of the tick numbers, so those (-3, -2 and 6 on the x-axis, -2 on the y-axis) are left out.
    const graph = plane({
      xmin: -3, xmax: 7, ymin: -6, ymax: 8, xstep: 1, ystep: 2, xlabel: 'x', ylabel: 'y',
      xtickFormat: (x) => ([-3, -2, 6].includes(x) ? '' : String(x)),
      ytickFormat: (y) => (y === -2 ? '' : String(y)),
    });
    graph.curve(hyperbolaFour, { from: -3, to: 7 });
    graph.curve(lineFiveMinus, { cls: 'curve-b', from: -3, to: 7 });
    graph.text(4.8, 1.4, 'y = 4/x', { anchor: 'start' });
    graph.text(-2.8, 3, 'y = 5 - x', { anchor: 'start' });
    return graph.svg({
      id: 'rational-inequalities-which-region',
      title: 'The curve y equals 4 over x and the straight line y equals 5 minus x',
      desc: 'A graph with x from minus 3 to 7 and y from minus 6 to 8. The solid curve has two pieces, one in the top right of the picture and one in the bottom left, with the axes as their guide lines. The dashed straight line slopes down from the top left to the bottom right. It crosses the top right piece of the curve twice and never meets the bottom left piece.',
    });
  },
};
