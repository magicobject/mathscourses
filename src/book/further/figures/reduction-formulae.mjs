// Figures for the Further Pure "Reduction formulae" page (src/pages/courses/further-pure/reduction-formulae.html).
//
// Every curve is drawn from the function its caption names, and test-unit/further-reduction-formulae.test.mjs checks the dots and the
// shaded areas against numerical integration. The first is a lesson picture and may give the numbers; the second belongs to a question,
// so its title and description say what the picture shows and never what the area is.
//   1. y = sin^2 x, sin^4 x and sin^8 x on 0 to pi/2: the higher the power, the smaller the area under the curve.
//   2. y = tan^6 x on 0 to pi/4, with the area under it shaded (question figure: find that area).
import { plane } from '../../alevel/figure-lib.mjs';
import { ticksWithout, withoutEmptyText, yNameBesideAxis } from '../graph-marks.mjs';

/** The three powers of sin x drawn in the lesson picture. */
export const SINE_POWERS = [2, 4, 8];
export const sinePower = (power) => (x) => Math.sin(x) ** power;

/** The question figure: y = tan^6 x. */
export const tanSixth = (x) => Math.tan(x) ** 6;

const quarterTurnTick = (x) => {
  if (Math.abs(x) < 1e-9) return '0';
  if (Math.abs(x - Math.PI / 4) < 1e-9) return 'pi/4';
  if (Math.abs(x - Math.PI / 2) < 1e-9) return 'pi/2';
  return String(Math.round(x * 1000) / 1000);
};

export const FIGURES = {
  // ---- lesson 2: powers of sin x ----
  'reduction-formulae-sine-powers': () => {
    const graph = plane({ xmin: -0.3, xmax: 1.9, ymin: -0.2, ymax: 1.2, xstep: Math.PI / 4, ystep: 0.2, xlabel: 'x', ylabel: 'y', xtickFormat: quarterTurnTick, ytickFormat: ticksWithout(-0.2) });
    graph.curve(sinePower(2), { from: 0, to: Math.PI / 2 });
    graph.curve(sinePower(4), { cls: 'curve-b', from: 0, to: Math.PI / 2 });
    graph.curve(sinePower(8), { cls: 'curve-c', from: 0, to: Math.PI / 2 });
    graph.point(Math.PI / 2, 1, { label: '(pi/2, 1)', dx: -12, dy: -14, anchor: 'end' });
    graph.text(0.04, 1.16, 'solid: sin^2 x', { anchor: 'start' });
    graph.text(0.04, 0.94, 'dashed: sin^4 x', { anchor: 'start' });
    graph.text(0.04, 0.72, 'dotted: sin^8 x', { anchor: 'start' });
    const picture = graph.svg({
      id: 'reduction-formulae-sine-powers',
      title: 'The curves y equals sin squared x, sin to the fourth x and sin to the eighth x, from x equals 0 to pi over 2',
      desc: 'A graph with x from minus 0.3 to 1.9 and y from minus 0.2 to 1.2. Three curves start at the origin and all end at the dot at pi over 2, 1. The solid curve, sin squared x, is the highest: it rises steadily. The dashed curve, sin to the fourth x, is lower, and the dotted curve, sin to the eighth x, is lowest, staying close to the x-axis for most of the way and then climbing steeply to the dot. So the area under the curve gets smaller as the power gets bigger.',
    });
    return withoutEmptyText(picture);
  },
  // ---- lesson 4, question: the area under tan^6 x ----
  'reduction-formulae-tan-area': () => {
    const graph = plane({ xmin: -0.2, xmax: 1.2, ymin: -0.2, ymax: 1.2, xstep: Math.PI / 4, ystep: 0.2, xlabel: 'x', ylabel: 'y', xtickFormat: quarterTurnTick, ytickFormat: ticksWithout(-0.2) });
    graph.shade(tanSixth, () => 0, 0, Math.PI / 4);
    graph.curve(tanSixth, { from: 0, to: Math.PI / 4 });
    graph.point(Math.PI / 4, 1, { label: '(pi/4, 1)', dx: -12, dy: -14, anchor: 'end' });
    const picture = graph.svg({
      id: 'reduction-formulae-tan-area',
      title: 'The curve y equals tan to the sixth x from x equals 0 to pi over 4, with the region under it shaded',
      desc: 'A graph with x from minus 0.2 to 1.2 and y from minus 0.2 to 1.2. A curve starts at the origin and stays very close to the x-axis for most of the interval, then climbs steeply to the dot at pi over 4, 1. The region between the curve and the x-axis, from x equals 0 to x equals pi over 4, is shaded.',
    });
    return yNameBesideAxis(withoutEmptyText(picture));
  },
};
