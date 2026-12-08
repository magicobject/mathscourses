// Figures for the Further Pure "Method of differences" page (src/pages/courses/further-pure/method-of-differences.html).
//
// The picture is drawn FROM the sum it shows: S_n = n / (n + 1) for n = 1 .. 8, the sum of the first n terms of 1 / (r(r+1)), and a
// dashed line at the sum to infinity, 1. It carries no question, so its description may give the numbers.
import { plane } from '../../alevel/figure-lib.mjs';

/** The sum of the first n terms of 1 / (r(r+1)). */
export const partialSum = (n) => n / (n + 1);

/** The numbers of terms the picture shows. */
export const TERMS_SHOWN = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);

export const SUM_TO_INFINITY = 1;

export const FIGURES = {
  // ---- lesson 5: the partial sums settle on the sum to infinity ----
  'method-of-differences-partial-sums': () => {
    const graph = plane({ xmin: 0, xmax: 9, ymin: 0, ymax: 1.2, xstep: 1, ystep: 0.2, xlabel: 'n', ylabel: 'S_n', ytickFormat: (value) => String(Math.round(value * 10) / 10) });
    graph.hline(SUM_TO_INFINITY);
    graph.text(0.5, SUM_TO_INFINITY + 0.07, 'sum to infinity = 1', { anchor: 'start' });
    for (const n of TERMS_SHOWN) graph.point(n, partialSum(n));
    return graph.svg({
      id: 'method-of-differences-partial-sums',
      title: 'The sum of the first n terms of one over r times r plus one, plotted for n from 1 to 8, getting closer to a dashed line at 1',
      desc: 'A graph with n along the bottom, from 0 to 9, and S n up the side, from 0 to 1.2. A dashed horizontal line at 1 is labelled sum to infinity equals 1. Eight dots show S n for n from 1 to 8. They are at one half, two thirds, three quarters, four fifths, five sixths, six sevenths, seven eighths and eight ninths. Each dot is higher than the one before, and each is closer to the dashed line, but none reaches it.',
    });
  },
};
