// Figures for the Cumulative distribution functions, medians and quartiles topic page
// (src/pages/courses/further-statistics/cumulative-distribution-functions.html). Lesson 1 has a sequence of three: the area
// under the parcels' density up to 3, the same area up to 4, and the graph of F with those two areas as its heights, each
// height worked out from F itself. The curves of lesson 5 are drawn from the density and
// cumulative distribution function worked in lesson 5, and the median line is placed where F reaches 0.5, so a picture
// cannot disagree with the working. The description gives no number a question asks for.
import { densityCurve } from '../figure-lib.mjs';

/** Lesson 5's worked example: f(x) = (x + 1)/4 for 0 <= x <= 2. */
export const medianDensity = (x) => (x < 0 || x > 2 ? 0 : (x + 1) / 4);
/** Its cumulative distribution function: F(x) = (x^2 + 2x)/8 for 0 <= x <= 2. */
export const medianCumulative = (x) => (x <= 0 ? 0 : x >= 2 ? 1 : (x * x + 2 * x) / 8);
/** The value where F = 0.5: the positive root of m^2 + 2m - 4 = 0. */
export const MEDIAN_OF_EXAMPLE = -1 + Math.sqrt(5);

/** Lesson 1's parcels: f(x) = x/12 for 1 <= x <= 5. NaN outside, so the density is drawn only where it is above 0. */
export const parcelDensity = (x) => (x < 1 || x > 5 ? NaN : x / 12);
/** Their cumulative distribution function: F(x) = (x^2 - 1)/24 for 1 <= x <= 5. */
export const parcelCumulative = (x) => (x <= 1 ? 0 : x >= 5 ? 1 : (x * x - 1) / 24);
/** The two masses whose area so far lesson 1 works out, each with its area and the density there, as the page writes them. */
export const PARCEL_AREAS = [{ mass: 3, area: '1/3', height: '1/4' }, { mass: 4, area: '5/8', height: '1/3' }];

/** The parcels' density with the area from 1 up to `mass` hatched and labelled with its value. */
const areaSoFar = ({ mass, area, height }, { name, title, desc }) => densityCurve({
  fn: parcelDensity,
  domain: [0, 6],
  ymax: 0.5,
  shade: [{ from: 1, to: mass }],
  xticks: [0, 1, 2, 3, 4, 5, 6],
  yticks: [{ at: parcelDensity(1), text: '1/12' }, { at: parcelDensity(mass), text: height }],
  readings: [{ x: 1 }, { x: mass }],
  callouts: [{ x: 1.7, y: 0.42, text: `area so far = ${area}`, to: [mass - 0.6, parcelDensity(mass - 0.6) * 0.6] }],
  xlabel: 'Mass, x kg',
  ylabel: 'f(x)',
  id: `cumulative-distribution-functions-${name}`,
  title,
  desc,
});

export const FIGURES = {
  // ---- lesson 1: the area so far, up to 3, up to 4, and then every area as a height of F ----
  'cumulative-distribution-functions-area-to-3': () => areaSoFar(PARCEL_AREAS[0], {
    name: 'area-to-3',
    title: 'The density of the mass of a parcel, with the area up to 3 kg hatched',
    desc: 'A straight line rises from x = 1 to x = 5. The region under it from 1 to 3 is hatched and labelled as the area so far. It is a trapezium: its two upright sides are the heights of the line at 1 and at 3.',
  }),
  'cumulative-distribution-functions-area-to-4': () => areaSoFar(PARCEL_AREAS[1], {
    name: 'area-to-4',
    title: 'The same density, with the area up to 4 kg hatched',
    desc: 'The same straight line from x = 1 to x = 5. The hatched trapezium now runs from 1 to 4, so it is wider and its right-hand side is taller than when it stopped at 3. More area has been collected.',
  }),
  'cumulative-distribution-functions-graph-of-f': () => densityCurve({
    fn: parcelCumulative,
    domain: [0, 6],
    ymax: 1.15,
    xticks: [0, 1, 2, 3, 4, 5, 6],
    yticks: [...PARCEL_AREAS.map(({ mass, area }) => ({ at: parcelCumulative(mass), text: area })), 1],
    readings: PARCEL_AREAS.map(({ mass }) => ({ x: mass })),
    xlabel: 'Mass, x kg',
    ylabel: 'F(x)',
    id: 'cumulative-distribution-functions-graph-of-f',
    title: 'The cumulative distribution function of the mass of a parcel',
    desc: 'The graph lies flat along the axis up to x = 1, rises in a curve that gets steeper from x = 1 to x = 5, and is flat at the height 1 after that. Two dots on the curve, at x = 3 and x = 4, have dashed lines to both axes. Their heights are the two areas hatched in the pictures of the density.',
  }),

  // ---- lesson 5: f and F on one x-scale, the median marked where F reaches 0.5 ----
  'cumulative-distribution-functions-median': () => densityCurve({
    fn: medianDensity,
    second: medianCumulative,
    legend: ['density f(x)', 'cumulative F(x)'],
    domain: [0, 2],
    marks: [{ x: MEDIAN_OF_EXAMPLE, label: 'median' }],
    xticks: [0, 0.5, 1, 1.5, 2],
    xlabel: 'x',
    ylabel: 'f(x) and F(x)',
    id: 'cumulative-distribution-functions-median',
    title: 'A density and its cumulative distribution function on one scale, with the median marked',
    desc: 'The solid line is the density, a straight line rising from 0.25 at x = 0 to 0.75 at x = 2. The dashed line is the cumulative distribution function, a curve that starts at 0 at x = 0, rises more steeply as x grows, and reaches 1 at x = 2. A dashed vertical line marks the median, where the cumulative curve is at half of its final height.',
  }),
};
