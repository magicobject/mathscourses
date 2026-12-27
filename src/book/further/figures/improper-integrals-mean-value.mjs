// Figures for the Further Pure "Improper integrals and mean value" page (src/pages/courses/further-pure/improper-integrals-mean-value.html).
//
// Both pictures are drawn FROM the functions they show, so a picture cannot disagree with its equation. Neither carries a
// question, so their descriptions may give the numbers.
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

/** The curve of lesson 1: y = 1 / x^2. */
export const reciprocalSquare = (x) => 1 / (x * x);

/** The area under 1 / x^2 from 1 to t, found from its antiderivative -1 / x. */
export const areaUnderReciprocalSquare = (t) => 1 - 1 / t;

/** The right-hand edge of the shaded area in the first picture. */
export const SHADED_UP_TO = 6;

/** The curve of lesson 5: y = x^2, over 0 to 3. */
export const square = (x) => x * x;

export const MEAN_INTERVAL = Object.freeze({ from: 0, to: 3 });

/** The area under x^2 from 0 to 3, found from its antiderivative x^3 / 3. */
export const areaUnderSquare = (to) => (to ** 3) / 3;

/** The mean value of x^2 over the interval: the area divided by the width. */
export const meanOfSquare = () => areaUnderSquare(MEAN_INTERVAL.to) / (MEAN_INTERVAL.to - MEAN_INTERVAL.from);

/** The curve of lesson 3, climbing without limit beside the y-axis, and where the shaded region starts in its picture. */
export const reciprocalRoot = (x) => 1 / Math.sqrt(x);
export const START_AT = 0.15;

export const FIGURES = {
  // ---- lesson 1: the area to infinity settles on 1 ----
  'improper-integrals-mean-value-to-infinity': () => {
    const graph = plane({ xmin: 0, xmax: 9, ymin: 0, ymax: 1.2, xstep: 1, ystep: 0.2, xlabel: 'x', ylabel: 'y', ytickFormat: (value) => String(Math.round(value * 10) / 10) });
    graph.shade(reciprocalSquare, () => 0, 1, SHADED_UP_TO);
    graph.curve(reciprocalSquare, { from: 1, to: 9 });
    graph.vline(SHADED_UP_TO);
    graph.text(SHADED_UP_TO + 0.2, 0.55, 'x = t', { anchor: 'start' });
    graph.text(1.9, 1.05, 'y = 1/x^2', { anchor: 'start' });
    return graph.svg({
      id: 'improper-integrals-mean-value-to-infinity',
      title: 'The curve y equals one over x squared from x equals 1, with the area under it from x equals 1 to x equals t shaded',
      desc: `A graph with x along the bottom, from 0 to 9, and y up the side, from 0 to 1.2. The curve starts at the point (1, 1) and falls steeply, then more and more slowly, towards the x-axis without touching it. The region under the curve from x equal to 1 up to a dashed vertical line at x equal to t is shaded. For the line drawn, t is ${SHADED_UP_TO} and the shaded area is ${areaUnderReciprocalSquare(SHADED_UP_TO).toFixed(3)}. Moving the line to the right adds more area, but the area never reaches 1.`,
    });
  },
  // ---- lesson 5: a rectangle with the same area as the region under the curve ----
  'improper-integrals-mean-value-mean-rectangle': () => {
    const { from, to } = MEAN_INTERVAL;
    const mean = meanOfSquare();
    const graph = plane({ xmin: -1, xmax: 4, ymin: -1, ymax: 10, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 2 });
    graph.shade(square, () => 0, from, to);
    graph.curve(square, { from: -1, to: 3.1 });
    graph.line(from, mean, to, mean);
    graph.vline(to);
    graph.text(3.15, mean + 0.5, 'mean', { anchor: 'start' });
    graph.text(3.15, mean - 0.9, 'value', { anchor: 'start' });
    graph.text(0.4, 8, 'y = x^2', { anchor: 'start' });
    return graph.svg({
      id: 'improper-integrals-mean-value-mean-rectangle',
      title: 'The curve y equals x squared from x equals 0 to x equals 3, with the area under it shaded and a horizontal line at the mean value',
      desc: `A graph with x along the bottom, from minus 1 to 4, and y up the side, from minus 1 to 10. The curve y equal to x squared rises from the origin to the point (3, 9). The region under the curve from x equal to 0 to x equal to 3 is shaded; its area is ${areaUnderSquare(to)}. A horizontal line at height ${mean} runs from x equal to 0 to x equal to 3. A rectangle with that line as its top, and the x-axis from 0 to 3 as its base, has the same area as the shaded region: ${mean} times ${to - from} is ${areaUnderSquare(to)}.`,
    });
  },

  // ---- lesson 3: stop short of the trouble spot, then close the gap ----
  'improper-integrals-mean-value-near-zero': () => {
    const graph = plane({ xmin: 0, xmax: 1.4, ymin: 0, ymax: 4.4, xstep: 0.5, ystep: 1, xlabel: 'x', ylabel: 'y', width: 520, height: 500, tickLabels: false });
    graph.shade(reciprocalRoot, () => 0, START_AT, 1);
    graph.curve(reciprocalRoot, { from: 1 / 4.4 ** 2, to: 1.2, samples: 1200 });
    graph.line(START_AT, 0, START_AT, reciprocalRoot(START_AT), { cls: 'guide' });
    graph.line(1, 0, 1, reciprocalRoot(1), { cls: 'line' });
    graph.text(START_AT, 0, 'x = s', { dy: 34 });
    graph.text(1, 0, '1', { dy: 34 });
    for (const y of [1, 2, 3, 4]) graph.text(0, y, String(y), { anchor: 'end', dx: -12, dy: 8 });
    graph.text(0.58, 0.45, '2 \u2212 2\u221as');
    graph.text(0.4, 2.4, 'y = 1/\u221ax', { anchor: 'start' });
    return graph.svg({
      id: 'improper-integrals-mean-value-near-zero',
      title: 'The curve y = 1 over root x climbing beside the y-axis, with the area from x = s to x = 1 shaded',
      desc: 'A graph with x from 0 to 1.4 and y from 0 to 4.4. The curve y equals 1 over the square root of x comes down from the top of the graph, right beside the y-axis, and flattens out to the right. The region under it from a dashed upright line at x equals s to the line x equals 1 is shaded and labelled 2 minus 2 root s, which is its area. Moving the line x equals s towards the y-axis adds a taller and thinner strip.',
    });
  },

  // ---- lesson 3: the curve 1 / x^2 on both sides of x = 0, all of it above the axis ----
  'improper-integrals-mean-value-both-sides': () => {
    const graph = plane({ xmin: -1.5, xmax: 1.5, ymin: 0, ymax: 7, width: 520, height: 480, left: 20, right: 20, top: 24, bottom: 60, grid: false, axes: false, ticks: false });
    const edge = 1 / Math.sqrt(7);
    for (const [from, to] of [[-1, -0.001], [0.001, 1]]) graph.shade((x) => Math.min(reciprocalSquare(x), 7), () => 0, from, to);
    graph.line(-1.4, 0, 1.4, 0, { cls: 'axis' });
    graph.line(0, 0, 0, 7, { cls: 'guide' });
    for (const x of [-1, 1]) graph.line(x, 0, x, reciprocalSquare(x), { cls: 'line' });
    graph.curve(reciprocalSquare, { from: -1.4, to: -edge, samples: 600 });
    graph.curve(reciprocalSquare, { from: edge, to: 1.4, samples: 600 });
    for (const [x, words] of [[-1, '\u22121'], [0, '0'], [1, '1']]) graph.text(x, 0, words, { dy: 34 });
    graph.text(0, 3, 'x = 0', { anchor: 'start', dx: 12 });
    graph.text(-0.65, 4.4, 'y = 1/x\u00b2', { anchor: 'end' });
    return graph.svg({
      id: 'improper-integrals-mean-value-both-sides',
      title: 'The curve y = 1 over x squared rising on both sides of the dashed line x = 0, with the area under it shaded from minus 1 to 1',
      desc: 'A horizontal axis marked minus 1, 0 and 1. The curve y equals 1 over x squared is above the axis on both sides. Both branches rise steeply as they come towards a dashed upright line at x equals 0, one from the left and one from the right. The region under each branch, between minus 1 and 1, is shaded.',
    });
  },
};
