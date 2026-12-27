// Figures for the Further Pure "First-order linear equations" page (src/pages/courses/further-pure/integrating-factor.html).
//
// Both pictures are lesson pictures and carry no question, so their descriptions may give the numbers. Each is drawn from a
// solution that test-unit/further-integrating-factor.test.mjs checks against its differential equation numerically (the
// slope found by a central difference), so a wrong curve could not agree with the equation it is drawn for.
//   1. dy/dx + 2y = 4 has the solutions y = 2 + c e^(-2x): one curve for each c, all closing in on the steady line y = 2,
//      and the curve through (0, 5) picked out.
//   2. dm/dt + 0.2m = 3 with m = 0 at t = 0 has the solution m = 15(1 - e^(-0.2t)): it rises towards the line m = 15.
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

/** The solution of dy/dx + 2y = 4 that has the constant c in y = 2 + c e^(-2x). */
export const familyCurve = (constantC) => (x) => 2 + constantC * Math.exp(-2 * x);
/** The constants drawn in the first picture. c = 3 is the curve through (0, 5). */
export const FAMILY_CONSTANTS = [3, 1, -1, -3];
/** The solution of dm/dt + 0.2m = 3 with m = 0 at t = 0. */
export const infusionCurve = (t) => 15 * (1 - Math.exp(-0.2 * t));
/** The marked time in the second picture. */
export const MARKED_TIME = 5;

export const FIGURES = {
  // ---- lesson 3: a general solution is a family of curves, and the starting value picks one ----
  'integrating-factor-solution-family': () => {
    const graph = plane({ xmin: -0.5, xmax: 3, ymin: -3, ymax: 8, xstep: 0.5, ystep: 1, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 2, skipY: [-2] });
    graph.hline(2);
    for (const constantC of FAMILY_CONSTANTS.slice(1)) graph.curve(familyCurve(constantC), { cls: 'curve-b' });
    graph.curve(familyCurve(FAMILY_CONSTANTS[0]));
    graph.point(0, 5, { label: '(0, 5)', dx: 14, dy: -10 });
    graph.text(2.1, 2.5, 'y = 2', { anchor: 'start' });
    graph.text(0.9, 4.2, 'c = 3', { anchor: 'start' });
    graph.text(1.2, 0.3, 'c = -3', { anchor: 'start' });
    return graph.svg({
      id: 'integrating-factor-solution-family',
      title: 'Four solution curves of the equation dy by dx plus 2y equals 4, all closing in on the line y equals 2',
      desc: 'A graph with x from minus a half to 3 and y from minus 3 to 8, and a dotted horizontal line at y equals 2. Four curves all have the form y equals 2 plus c times e to the minus 2x. The solid curve is the one with c equal to 3: it starts at the dot at 0, 5, and falls quickly towards the line y equals 2 from above. Two dashed curves with c equal to 1 and c equal to minus 1 sit closer to the line, one above and one below it. A dashed curve with c equal to minus 3 is the lowest. As x grows every curve gets closer to the line y equals 2 and none crosses it.',
    });
  },
  // ---- lesson 5: a steady infusion levels off ----
  'integrating-factor-infusion-graph': () => {
    const graph = plane({ xmin: -2, xmax: 22, ymin: -2, ymax: 18, xstep: 2, ystep: 2, xlabel: 't', ylabel: 'm', tickLabels: false });
    numbersAtEdges(graph, { xstep: 4, ystep: 4 });
    graph.hline(15);
    graph.curve(infusionCurve, { from: 0, to: 22 });
    graph.point(MARKED_TIME, infusionCurve(MARKED_TIME), { label: '(5, 9.48)', dx: 14, dy: 34 });
    graph.text(14, 16, 'm = 15', { anchor: 'start' });
    return graph.svg({
      id: 'integrating-factor-infusion-graph',
      title: 'The concentration m against the time t for a steady drug infusion, levelling off at 15',
      desc: 'A graph with t from minus 2 to 22 and m from minus 2 to 18, and a dotted horizontal line at m equals 15. The curve starts at the origin, where the concentration is 0, and rises steeply at first and then more and more slowly. It passes through the dot at 5, 9.48 and gets closer and closer to the line m equals 15 without reaching it.',
    });
  },

  // ---- lesson 5: the tank of the worked example, one pipe in and one pipe out ----
  'integrating-factor-tank': () => {
    const graph = plane({ xmin: 0, xmax: 520, ymin: 0, ymax: 540, width: 520, height: 540, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });
    const [left, right, base, rim, water] = [110, 410, 150, 400, 330];
    graph.raw(`<rect class="shade" x="${left}" y="${540 - water}" width="${right - left}" height="${water - base}"/>`);
    for (const [from, to] of [[[left, rim], [left, base]], [[left, base], [right, base]], [[right, base], [right, rim]], [[left, water], [right, water]]]) graph.line(...from, ...to, { cls: 'line' });
    const arrow = (name, x, from, to) => graph.raw(`<line class="line" data-arrow="${name}" x1="${x}" y1="${540 - from}" x2="${x}" y2="${540 - to - 14}"/><polygon class="arrowhead" points="${x},${540 - to} ${x - 8},${540 - to - 15} ${x + 8},${540 - to - 15}"/>`);
    arrow('in', 170, 430, 345);
    arrow('out', 350, base, 80);
    graph.text(30, 505, 'in: 2 litres a minute,', { anchor: 'start' });
    graph.text(30, 465, '3 grams of salt a litre', { anchor: 'start' });
    graph.text(260, 275, '100 + t litres,');
    graph.text(260, 235, 'S grams of salt');
    graph.text(490, 48, 'out: 1 litre a minute,', { anchor: 'end' });
    graph.text(490, 8, 'S/(100 + t) grams a litre', { anchor: 'end' });
    return graph.svg({
      id: 'integrating-factor-tank',
      title: 'A tank with salt solution flowing in at the top and the mixture flowing out at the bottom',
      desc: 'A tank partly full of water. An arrow into the tank from above is labelled in: 2 litres a minute, 3 grams of salt a litre. Inside the tank is written 100 plus t litres, S grams of salt. An arrow out of the bottom of the tank is labelled out: 1 litre a minute, S divided by 100 plus t grams a litre.',
    });
  },
};
