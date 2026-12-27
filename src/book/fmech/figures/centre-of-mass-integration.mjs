// Figures for the Centre of mass of a lamina by integration topic page
// (src/pages/courses/further-mechanics/centre-of-mass-integration.html). Each is drawn by lamina()
// (src/book/fmech/figure-lib.mjs): a curved edge is a polygon through points worked out here from the curve's own
// equation, a strip is an outline rectangle, and the centre of a strip is a dot. A centre of mass G is marked only on a
// figure that belongs to a worked example; a figure on a question carries the region and never G.
import { lamina } from '../figure-lib.mjs';

const CURVE_POINTS = 40;

/** Points along y = curve(x) from x = from to x = to, in order. */
export function curvePoints(curve, from, to, count = CURVE_POINTS) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / count;
    return [x, curve(x)];
  });
}

/** The region under y = curve(x) and above the x-axis, from x = from to x = to, as the corners of a polygon. */
export const regionUnder = (curve, from, to) => [[from, 0], ...curvePoints(curve, from, to), [to, 0]];

/** The region between an upper and a lower curve that meet at x = from and x = to. */
export const regionBetween = (upper, lower, from, to) => [...curvePoints(upper, from, to), ...curvePoints(lower, from, to).reverse()];

// the curves of the page's figures
export const quarterOfFourStrips = (x) => (x * x) / 4; // lesson 1: y = x^2 / 4, 0 <= x <= 4
export const rootCurve = (x) => Math.sqrt(x); // lessons 2 and 3: y = sqrt(x), 0 <= x <= 4
export const lineTwoX = (x) => 2 * x; // lesson 6: the upper edge
export const squareCurve = (x) => x * x; // lesson 6: the lower edge
export const quarterCircleOfThree = (x) => Math.sqrt(Math.max(0, 9 - x * x)); // lesson 7: radius 3
export const hillCurve = (x) => 8 * x - 2 * x * x; // lesson 5: the hill, 0 <= x <= 4
export const examThreeCurve = (x) => 16 - x * x; // exam question 3: y = 16 - x^2, 0 <= x <= 4

const FOUR_STRIP_MIDDLES = [0.5, 1.5, 2.5, 3.5];
const SIX_STRIP_WIDTH = 4 / 6;

export const FIGURES = {
  // ---- lesson 1: from pieces to strips ----
  'centre-of-mass-integration-four-strips': () => lamina({
    id: 'centre-of-mass-integration-four-strips',
    title: 'The region under y = x squared over 4 cut into four strips, each with its centre marked',
    desc: 'Axes from 0 to 5 metres across and 0 to 4.5 metres up. The shaded region lies under the curve y = x squared over 4, from x = 0 to x = 4, where the curve reaches a height of 4. Four outline rectangles, each 1 metre wide, stand on the x-axis, with heights equal to the height of the curve at the middle of each one: at x = 0.5, 1.5, 2.5 and 3.5. The centre of each rectangle is a dot, numbered 1 to 4 from left to right, half way up its rectangle.',
    axes: { xmin: 0, xmax: 5, ymin: 0, ymax: 4.5, step: 1, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: regionUnder(quarterOfFourStrips, 0, 4), style: 'lamina' },
      ...FOUR_STRIP_MIDDLES.map((middle) => ({ kind: 'rectangle', from: [middle - 0.5, 0], to: [middle + 0.5, quarterOfFourStrips(middle)], style: 'frame' })),
    ],
    particles: FOUR_STRIP_MIDDLES.map((middle, i) => ({ at: [middle, quarterOfFourStrips(middle) / 2], label: String(i + 1), side: i === 0 ? 'above' : 'right' })),
  }),

  // ---- lesson 2: one strip ----
  'centre-of-mass-integration-strip': () => lamina({
    id: 'centre-of-mass-integration-strip',
    title: 'One thin strip of the region under y = the square root of x, with its centre half way up',
    desc: 'Axes from 0 to 5 metres across and 0 to 2.5 metres up. The shaded region lies under the curve y = the square root of x, from x = 0 to x = 4. One thin outline strip stands on the x-axis at x = 2.5, of width delta x, reaching up to the curve. Its centre, marked C, is a dot half way up the strip, at the point (x, half of y).',
    axes: { xmin: 0, xmax: 5, ymin: 0, ymax: 2.5, step: 0.5, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: regionUnder(rootCurve, 0, 4), style: 'lamina' },
      { kind: 'rectangle', from: [2.4, 0], to: [2.6, rootCurve(2.5)], style: 'frame' },
    ],
    particles: [{ at: [2.5, rootCurve(2.5) / 2], label: 'C', side: 'right' }],
  }),
  'centre-of-mass-integration-six-strips': () => lamina({
    id: 'centre-of-mass-integration-six-strips',
    title: 'The region under y = the square root of x cut into six strips, with the centre of each strip as a dot',
    desc: 'The same region as the last figure, under y = the square root of x from x = 0 to x = 4, cut into six outline strips of equal width standing on the x-axis. The centre of each strip is a dot half way up it. The dots rise from left to right, and they are all below the curve, because each one is half way up.',
    axes: { xmin: 0, xmax: 5, ymin: 0, ymax: 2.5, step: 0.5, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: regionUnder(rootCurve, 0, 4), style: 'lamina' },
      ...Array.from({ length: 6 }, (_, i) => ({ kind: 'rectangle', from: [i * SIX_STRIP_WIDTH, 0], to: [(i + 1) * SIX_STRIP_WIDTH, rootCurve((i + 0.5) * SIX_STRIP_WIDTH)], style: 'frame' })),
    ],
    particles: Array.from({ length: 6 }, (_, i) => ({ at: [(i + 0.5) * SIX_STRIP_WIDTH, rootCurve((i + 0.5) * SIX_STRIP_WIDTH) / 2], label: String(i + 1), side: 'above' })),
  }),

  // ---- lesson 5: strips that match ----
  'centre-of-mass-integration-hill': () => lamina({
    id: 'centre-of-mass-integration-hill',
    title: 'The region under y = 8x minus 2x squared with its line of symmetry and a pair of matching strips',
    desc: 'Axes from 0 to 5 metres across and 0 to 9 metres up. The shaded region is a hill that starts at the origin, is highest at x = 2, and comes back to the axis at x = 4. A dashed vertical line runs up through x = 2. Two outlined strips of the same width and the same height, 6 metres, stand at x = 1 and x = 3, one on each side of the dashed line and at the same distance from it.',
    axes: { xmin: 0, xmax: 5, ymin: 0, ymax: 9, step: 1, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: regionUnder(hillCurve, 0, 4), style: 'lamina' },
      ...[1, 3].map((middle) => ({ kind: 'rectangle', from: [middle - 0.15, 0], to: [middle + 0.15, hillCurve(middle)], style: 'frame' })),
    ],
    lines: [[[2, 0], [2, 8.8]]],
  }),

  // ---- lesson 6: between two curves ----
  'centre-of-mass-integration-between': () => lamina({
    id: 'centre-of-mass-integration-between',
    title: 'The region between y = 2x and y = x squared, with one strip and the centre of mass of the region',
    desc: 'Axes from 0 to 3 metres across and 0 to 4.5 metres up. The shaded region lies between the line y = 2x above and the curve y = x squared below; they meet at the origin and at (2, 4). One thin outline strip at x = 0.8 runs from the curve up to the line. Its centre, marked C, is a dot half way between the two, at the mean of the two heights. The centre of mass of the whole region, marked G, is at (1, 1.6).',
    axes: { xmin: 0, xmax: 3, ymin: 0, ymax: 4.5, step: 0.5, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: regionBetween(lineTwoX, squareCurve, 0, 2), style: 'lamina' },
      { kind: 'rectangle', from: [0.75, squareCurve(0.8)], to: [0.85, lineTwoX(0.8)], style: 'frame' },
    ],
    particles: [{ at: [0.8, (lineTwoX(0.8) + squareCurve(0.8)) / 2], label: 'C', side: 'left' }],
    marks: [{ at: [1, 1.6], label: 'G', side: 'right' }],
  }),

  // ---- lesson 7: where the standard results come from ----
  'centre-of-mass-integration-quarter-circle': () => lamina({
    id: 'centre-of-mass-integration-quarter-circle',
    title: 'A quarter circle of radius 3 with one strip and its centre of mass',
    desc: 'Axes from 0 to 4 metres across and 0 to 4 metres up. The shaded region is a quarter of a circle of radius 3 with its centre at the origin, under the curve y = the square root of 9 minus x squared. One thin outline strip at x = 1.5 reaches from the x-axis to the arc, with its centre C half way up. The centre of mass G is on the line y = x, the line of symmetry, at about (1.27, 1.27).',
    axes: { xmin: 0, xmax: 4, ymin: 0, ymax: 4, step: 0.5, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: regionUnder(quarterCircleOfThree, 0, 3), style: 'lamina' },
      { kind: 'rectangle', from: [1.4, 0], to: [1.6, quarterCircleOfThree(1.5)], style: 'frame' },
    ],
    lines: [[[0, 0], [3, 3]]],
    particles: [{ at: [1.5, quarterCircleOfThree(1.5) / 2], label: 'C', side: 'right' }],
    marks: [{ at: [4 / Math.PI, 4 / Math.PI], label: 'G', side: 'left' }],
  }),

  // ---- exam question 3 ----
  'centre-of-mass-integration-q-exam': () => lamina({
    id: 'centre-of-mass-integration-q-exam',
    title: 'The region under y = 16 minus x squared in the first quarter of the axes',
    desc: 'Axes from 0 to 5 metres across and 0 to 18 metres up. The shaded region lies under the curve y = 16 minus x squared, from x = 0, where the curve is 16 metres high, to x = 4, where it meets the x-axis. The straight edges run along the x-axis from O to 4 and the part of the y-axis from O up to 16. No centre of mass is marked.',
    axes: { xmin: 0, xmax: 5, ymin: 0, ymax: 18, step: 2, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [{ kind: 'polygon', points: regionUnder(examThreeCurve, 0, 4), style: 'lamina' }],
  }),
};
