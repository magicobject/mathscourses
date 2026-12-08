// Figures for the Further Pure "First-order linear equations" page (src/pages/courses/further-pure/integrating-factor.html).
//
// Both pictures are lesson pictures and carry no question, so their descriptions may give the numbers. Each is drawn from a
// solution that test-unit/further-integrating-factor.test.mjs checks against its differential equation numerically (the
// slope found by a central difference), so a wrong curve could not agree with the equation it is drawn for.
//   1. dy/dx + 2y = 4 has the solutions y = 2 + A e^(-2x): one curve for each A, all closing in on the steady line y = 2,
//      and the curve through (0, 5) picked out.
//   2. dC/dt + 0.2C = 3 with C = 0 at t = 0 has the solution C = 15(1 - e^(-0.2t)): it rises towards the line C = 15.
import { plane } from '../../alevel/figure-lib.mjs';

/** The solution of dy/dx + 2y = 4 that has the constant A in y = 2 + A e^(-2x). */
export const familyCurve = (constantA) => (x) => 2 + constantA * Math.exp(-2 * x);
/** The constants drawn in the first picture. A = 3 is the curve through (0, 5). */
export const FAMILY_CONSTANTS = [3, 1, -1, -3];
/** The solution of dC/dt + 0.2C = 3 with C = 0 at t = 0. */
export const infusionCurve = (t) => 15 * (1 - Math.exp(-0.2 * t));
/** The marked time in the second picture. */
export const MARKED_TIME = 5;

export const FIGURES = {
  // ---- lesson 3: a general solution is a family of curves, and the starting value picks one ----
  'integrating-factor-solution-family': () => {
    const graph = plane({ xmin: -0.5, xmax: 3, ymin: -3, ymax: 8, xstep: 0.5, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.hline(2);
    for (const constantA of FAMILY_CONSTANTS.slice(1)) graph.curve(familyCurve(constantA), { cls: 'curve-b' });
    graph.curve(familyCurve(FAMILY_CONSTANTS[0]));
    graph.point(0, 5, { label: '(0, 5)', dx: 14, dy: -10 });
    graph.text(2.1, 2.5, 'y = 2', { anchor: 'start' });
    graph.text(0.9, 4.2, 'A = 3', { anchor: 'start' });
    graph.text(0.9, 1.5, 'A = -3', { anchor: 'start' });
    return graph.svg({
      id: 'integrating-factor-solution-family',
      title: 'Four solution curves of the equation dy by dx plus 2y equals 4, all closing in on the line y equals 2',
      desc: 'A graph with x from minus a half to 3 and y from minus 3 to 8, and a dotted horizontal line at y equals 2. Four curves all have the form y equals 2 plus A times e to the minus 2x. The solid curve is the one with A equal to 3: it starts at the dot at 0, 5, and falls quickly towards the line y equals 2 from above. Two dashed curves with A equal to 1 and A equal to minus 1 sit closer to the line, one above and one below it. A dashed curve with A equal to minus 3 is the lowest. As x grows every curve gets closer to the line y equals 2 and none crosses it.',
    });
  },
  // ---- lesson 5: a steady infusion levels off ----
  'integrating-factor-infusion-graph': () => {
    const graph = plane({ xmin: -2, xmax: 22, ymin: -2, ymax: 18, xstep: 2, ystep: 2, xlabel: 't', ylabel: 'C' });
    graph.hline(15);
    graph.curve(infusionCurve, { from: 0, to: 22 });
    graph.point(MARKED_TIME, infusionCurve(MARKED_TIME), { label: '(5, 9.48)', dx: 14, dy: 22 });
    graph.text(14, 16, 'C = 15', { anchor: 'start' });
    return graph.svg({
      id: 'integrating-factor-infusion-graph',
      title: 'The concentration C against the time t for a steady drug infusion, levelling off at 15',
      desc: 'A graph with t from minus 2 to 22 and C from minus 2 to 18, and a dotted horizontal line at C equals 15. The curve starts at the origin, where the concentration is 0, and rises steeply at first and then more and more slowly. It passes through the dot at 5, 9.48 and gets closer and closer to the line C equals 15 without reaching it.',
    });
  },
};
