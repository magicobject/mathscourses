// Figures for the Further Pure "Arc length and surface area of revolution" page
// (src/pages/courses/further-pure/arc-length-surface-area.html).
//
// All three belong to lessons, so they may give numbers. test-unit/further-arc-length-surface-area.test.mjs recomputes the numbers
// they carry (the chord total, the arch length 8, the radius at x = 2) by numerical integration.
//   1. y = x^3/6 + 1/(2x) from x = 1 to 2 with four chords: the chords add up to about 1.4125, the curve is 17/12 = 1.4167.
//   2. One arch of the cycloid x = t - sin t, y = 1 - cos t: its length is 8.
//   3. y = sqrt(x) from x = 0 to 4 and its mirror image, with the radius y marked at x = 2.
import { plane } from '../../alevel/figure-lib.mjs';

/** The lesson 1 curve y = x^3/6 + 1/(2x), whose length from x = 1 to 2 is 17/12. */
export const chordCurve = (x) => (x ** 3) / 6 + 1 / (2 * x);
/** The x-values of the four chords drawn on it. */
export const CHORD_XS = [1, 1.25, 1.5, 1.75, 2];

/** One arch of the cycloid of a wheel of radius 1. */
export const cycloidX = (t) => t - Math.sin(t);
export const cycloidY = (t) => 1 - Math.cos(t);

export const FIGURES = {
  // ---- lesson 1: chords close in on the curve ----
  'arc-length-surface-area-chords': () => {
    const graph = plane({ xmin: 0, xmax: 2.4, ymin: 0, ymax: 2, xstep: 0.5, ystep: 0.5, xlabel: 'x', ylabel: 'y' });
    graph.curve(chordCurve, { from: 1, to: 2 });
    for (let i = 0; i + 1 < CHORD_XS.length; i += 1) {
      graph.line(CHORD_XS[i], chordCurve(CHORD_XS[i]), CHORD_XS[i + 1], chordCurve(CHORD_XS[i + 1]), { cls: 'curve-b' });
    }
    for (const x of CHORD_XS.slice(1, -1)) graph.point(x, chordCurve(x));
    graph.point(1, chordCurve(1), { label: '(1, 2/3)', dx: -12, dy: -12, anchor: 'end' });
    graph.point(2, chordCurve(2), { label: '(2, 19/12)', dx: -12, dy: -14, anchor: 'end' });
    graph.text(1.1, 0.5, 'chords: 1.4125', { anchor: 'start' });
    graph.text(1.1, 0.2, 'curve: 1.4167', { anchor: 'start' });
    return graph.svg({
      id: 'arc-length-surface-area-chords',
      title: 'The curve y equals x cubed over 6 plus 1 over 2x from x equals 1 to 2, with four straight chords joining points on it',
      desc: 'A graph with x from 0 to 2.4 and y from 0 to 2. A curve runs from the dot at 1, 2/3, where it is flat, rising more and more steeply to the dot at 2, 19/12. Five dots mark points on the curve, at x equal to 1, 1.25, 1.5, 1.75 and 2. Four short straight chords, drawn dashed, join the dots in turn and sit just above the curve. The chords add up to about 1.4125, and the exact length of the curve is 17/12, about 1.4167, so the chords are a little shorter than the curve.',
    });
  },
  // ---- lesson 2: one arch of a cycloid ----
  'arc-length-surface-area-cycloid': () => {
    const graph = plane({ xmin: 0, xmax: 7, ymin: 0, ymax: 3, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.parametric(cycloidX, cycloidY, 0, 2 * Math.PI);
    graph.text(Math.PI, 2.6, 'arch length = 8');
    return graph.svg({
      id: 'arc-length-surface-area-cycloid',
      title: 'One arch of the cycloid x equals t minus sin t, y equals 1 minus cos t, for t from 0 to 2 pi',
      desc: 'A graph with x from 0 to 7 and y from 0 to 3. A single arch starts at the origin, where it comes up steeply from the x-axis, rises to a smooth peak of height 2 above x equal to pi, and comes down steeply to touch the x-axis again at x equal to 2 pi, about 6.28. The length of the arch, measured along the curve, is 8.',
    });
  },
  // ---- lesson 4: a curve spun about the x-axis ----
  'arc-length-surface-area-spin': () => {
    const graph = plane({ xmin: -0.5, xmax: 5, ymin: -3, ymax: 3, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.curve(Math.sqrt, { from: 0, to: 4 });
    graph.curve((x) => -Math.sqrt(x), { cls: 'curve-b', from: 0, to: 4 });
    graph.line(2, 0, 2, Math.sqrt(2), { cls: 'guide' });
    graph.point(2, Math.sqrt(2));
    graph.text(2.1, 0.6, 'radius y', { anchor: 'start' });
    graph.text(3.6, 2.45, 'y = sqrt(x)');
    graph.text(3.5, -2.5, 'mirror image');
    return graph.svg({
      id: 'arc-length-surface-area-spin',
      title: 'The curve y equals the square root of x from x equals 0 to 4, with its mirror image below the x-axis, and the height y marked at x equals 2',
      desc: 'A graph with x from minus a half to 5 and y from minus 3 to 3. A solid curve starts at the origin and rises to the point 4, 2, getting flatter as it goes. Its mirror image in the x-axis is drawn dashed, falling to the point 4, minus 2. At x equal to 2 a vertical dashed line runs from the x-axis up to a dot on the solid curve, at height the square root of 2, about 1.41. This height is the radius of the circle that the dot sweeps out when the curve is spun about the x-axis.',
    });
  },
};
