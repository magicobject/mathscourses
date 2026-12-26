// Figures for the Further Pure "Arc length and surface area of revolution" page
// (src/pages/courses/further-pure/arc-length-surface-area.html).
//
// All belong to lessons, so they may give numbers. test-unit/further-arc-length-surface-area.test.mjs recomputes the numbers
// they carry (the chord total, the arch length 8, the radius at x = 2) by numerical integration. The polar step of lesson 3
// (polarStepCurve, POLAR_STEP) is drawn with an exaggerated angle, and carries letters only.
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

/**
 * The tiny step of lesson 3, drawn large: the curve r = f(theta), the angle of the first ray and the (exaggerated) step in angle.
 * The arc of radius f(start) between the two rays is r d theta long, and the rest of the second ray up to the curve is dr.
 */
export const polarStepCurve = (theta) => 2 + 3 * theta;
export const POLAR_STEP = Object.freeze({ start: (20 * Math.PI) / 180, step: (35 * Math.PI) / 180 });

const POLAR_WIDTH = 600;
const POLAR_MARGIN = Object.freeze({ left: 30, right: 30, top: 30, bottom: 30 });

export const FIGURES = {
  // ---- lesson 3: a step along a polar curve ----
  'arc-length-surface-area-polar-step': () => {
    const [xmin, xmax, ymin, ymax] = [-0.4, 5.2, -0.4, 5];
    const unit = (POLAR_WIDTH - POLAR_MARGIN.left - POLAR_MARGIN.right) / (xmax - xmin);
    const height = Math.round((ymax - ymin) * unit + POLAR_MARGIN.top + POLAR_MARGIN.bottom);
    const graph = plane({ xmin, xmax, ymin, ymax, width: POLAR_WIDTH, height, ...POLAR_MARGIN, grid: false, ticks: false, axes: false });
    const { start, step } = POLAR_STEP;
    const end = start + step;
    const [r, rEnd] = [polarStepCurve(start), polarStepCurve(end)];
    const at = (radius, angle) => [radius * Math.cos(angle), radius * Math.sin(angle)];
    const arc = (radius, cls) => graph.parametric((t) => radius * Math.cos(t), (t) => radius * Math.sin(t), start, end, { cls });
    graph.line(0, 0, 4.9, 0, { cls: 'guide' });
    graph.line(0, 0, ...at(4.5, start), { cls: 'line' });
    // the second ray is left out along dr, so that the dotted step shows by itself
    graph.line(0, 0, ...at(r, end), { cls: 'line' });
    graph.line(...at(rEnd, end), ...at(rEnd + 0.55, end), { cls: 'line' });
    arc(1, 'line');
    arc(r, 'curve-b');
    graph.line(...at(r, end), ...at(rEnd, end), { cls: 'curve-c' });
    graph.parametric((t) => polarStepCurve(t) * Math.cos(t), (t) => polarStepCurve(t) * Math.sin(t), start, end, { cls: 'curve' });
    // the right angle where the arc meets the second ray: one side out along the ray, one back along the arc
    const corner = at(r, end);
    const outwards = at(0.3, end);
    const back = [0.3 * Math.sin(end), -0.3 * Math.cos(end)];
    const points = [[corner[0] + outwards[0], corner[1] + outwards[1]], [corner[0] + outwards[0] + back[0], corner[1] + outwards[1] + back[1]], [corner[0] + back[0], corner[1] + back[1]]];
    graph.raw(`<path class="guide" style="stroke-dasharray:none" d="${points.map(([x, y], index) => `${index ? 'L' : 'M'}${+graph.X(x).toFixed(2)} ${+graph.Y(y).toFixed(2)}`).join(' ')}"/>`);
    graph.raw(`<g data-polar-step="${[start, end, r, rEnd].map((value) => +value.toFixed(6)).join(',')}"></g>`);
    graph.point(...at(r, start));
    graph.point(...at(rEnd, end));
    graph.point(0, 0);
    const middle = start + step / 2;
    graph.text(...at(1.45, middle), 'd\u03b8', { dy: 8 });
    graph.text(...at(r - 0.6, middle), 'r d\u03b8', { dy: 8 });
    graph.text(...at((r + rEnd) / 2, end), 'dr', { anchor: 'end', dx: -16 });
    graph.text(...at(polarStepCurve(middle), middle), 'ds', { anchor: 'start', dx: 16, dy: 8 });
    graph.text(1.7, 0.2, 'r');
    graph.text(4.7, 1.15, 'angle \u03b8', { anchor: 'middle' });
    graph.text(...at(rEnd + 0.4, end), 'angle \u03b8 + d\u03b8', { anchor: 'end', dx: -18 });
    graph.text(-0.1, -0.35, 'pole', { anchor: 'start' });
    return graph.svg({
      id: 'arc-length-surface-area-polar-step',
      title: 'A small step along a polar curve: an arc of length r d theta, a step dr along the ray, and the piece of curve ds',
      desc: 'Two straight rays start at the pole, one at angle theta and one at angle theta plus d theta. A curve crosses from the first ray to the second, further from the pole on the second. A dashed circular arc of radius r goes from the curve on the first ray across to the second ray and is labelled r d theta. From there a dotted step along the second ray, labelled dr, reaches the curve. The piece of curve joining the two points is labelled ds. A small square marks the right angle between the arc and the ray. The angle between the rays is drawn much larger than it would be.',
    });
  },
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
