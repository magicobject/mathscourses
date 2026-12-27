// Figures for the Cumulative distribution functions, medians and quartiles topic page
// (src/pages/courses/further-statistics/cumulative-distribution-functions.html). Lesson 1 has a sequence of three: the area
// under the parcels' density up to 3, the same area up to 4, and the graph of F with those two areas as its heights, each
// height worked out from F itself. The curves of lesson 5 are drawn from the density and
// cumulative distribution function worked in lesson 5, and the median line is placed where F reaches 0.5, so a picture
// cannot disagree with the working. The description gives no number a question asks for.
import { densityCurve } from '../figure-lib.mjs';
import { frame, finish } from '../../stats/figure-lib.mjs';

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

/** Where the parcels' F reaches a given level: x squared = 1 + 24 times the level. */
export const parcelValueAt = (level) => Math.sqrt(1 + 24 * level);
export const PARCEL_QUARTERS = [0.25, 0.5, 0.75].map((level) => ({ level, mass: parcelValueAt(level) }));

/** Lesson 6's density in two pieces: 2x/15 up to the join at 3, then (5 - x)/5 up to 5. */
export const JOIN = 3;
export const twoPieceDensity = (x) => (x < 0 || x > 5 ? NaN : x <= JOIN ? (2 * x) / 15 : (5 - x) / 5);
/** The area of the first piece: the integral of 2x/15 from 0 to the join. */
export const AREA_TO_JOIN = (JOIN * JOIN) / 15;
const AFTER_JOIN = 4;

/** Lesson 7's wait: exactly 0 with probability 0.3, and otherwise with density 7x/80 from 0 to 4. */
export const NO_WAIT = 0.3;
export const waitCumulative = (x) => (x < 0 ? 0 : x >= 4 ? 1 : NO_WAIT + (7 * x * x) / 160);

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

  // ---- lesson 4: one area taken away from another ----
  'cumulative-distribution-functions-between': () => densityCurve({
    fn: parcelDensity,
    domain: [0, 6],
    ymax: 0.5,
    shade: [{ from: 1, to: 4 }],
    shadeOther: [{ from: 1, to: 2, isOver: true }],
    xticks: [0, 1, 2, 3, 4, 5, 6],
    callouts: [
      { x: 1.3, y: 0.28, text: 'F(2), taken away', to: [1.6, 0.09] },
      { x: 2.6, y: 0.4, text: 'P(2 < X < 4)', to: [3, 0.16] },
    ],
    xlabel: 'Mass, x kg',
    ylabel: 'f(x)',
    id: 'cumulative-distribution-functions-between',
    title: 'The density of the parcels, with the area up to 4 hatched and the area up to 2 hatched again across it',
    desc: 'A straight line rising from x = 1 to x = 5. The area under it from 1 to 4 is hatched one way. The part of it from 1 to 2 is hatched the other way as well, so it is crossed: that is F(2), taken away. The strip from 2 to 4 is hatched once: that is what is left, P(2 < X < 4).',
  }),

  // ---- lesson 5: reading the quartiles and the median from the graph of F ----
  'cumulative-distribution-functions-quartiles': () => densityCurve({
    fn: parcelCumulative,
    domain: [0, 6],
    ymax: 1.15,
    xticks: [0, 1, ...PARCEL_QUARTERS.map(({ mass }) => ({ at: mass, text: mass.toFixed(2) })), 5, 6],
    yticks: [...PARCEL_QUARTERS.map(({ level }) => level), 1],
    readings: PARCEL_QUARTERS.map(({ mass }) => ({ x: mass })),
    xlabel: 'Mass, x kg',
    ylabel: 'F(x)',
    id: 'cumulative-distribution-functions-quartiles',
    title: 'The graph of F for the parcels, read across from 0.25, 0.5 and 0.75 and down to the axis',
    desc: `A curve that is 0 up to x = 1 and rises to 1 at x = 5. Three dashed lines run across from 0.25, 0.5 and 0.75 on the vertical axis to the curve, and then down to the horizontal axis, at ${PARCEL_QUARTERS.map(({ mass }) => mass.toFixed(2)).join(', ')}. The first two are further apart than the last two.`,
  }),

  // ---- lesson 6: the area of the first piece is already collected ----
  'cumulative-distribution-functions-pieces': () => densityCurve({
    fn: twoPieceDensity,
    domain: [0, 6],
    ymax: 0.56,
    shade: [{ from: 0, to: JOIN }],
    shadeOther: [{ from: JOIN, to: AFTER_JOIN }],
    xticks: [0, 1, 2, JOIN, { at: AFTER_JOIN, text: 'x' }, 5, 6],
    callouts: [
      { x: 1.2, y: 0.38, text: `F(3) = ${AREA_TO_JOIN}`, to: [2, 0.14] },
      { x: 4.4, y: 0.44, text: 'the new area', to: [3.5, 0.15] },
    ],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'cumulative-distribution-functions-pieces',
    title: 'A density in two pieces, with all of the first piece hatched one way and part of the second the other way',
    desc: `Two straight lines meet at x = 3: the first rises from 0, the second falls to 0 at x = 5. The whole area under the first is hatched and labelled F(3) = ${AREA_TO_JOIN}. After the join, the area as far as a value x between 3 and 5 is hatched the other way and labelled the new area.`,
  }),

  // ---- lesson 7: a jump, then a smooth rise ----
  'cumulative-distribution-functions-jump': () => {
    const p = frame('jumpGraph', { xmin: -1, xmax: 5, ymax: 1.1, xticks: [-1, 0, 1, 2, 3, 4, 5], yticks: [NO_WAIT, 1], xlabel: 'Waiting time, x minutes', ylabel: 'F(x)' });
    p.line(-1, 0, 0, 0, { cls: 'curve' });
    p.line(0, 0, 0, NO_WAIT, { cls: 'guide' });
    p.line(-1, NO_WAIT, 0, NO_WAIT, { cls: 'guide' });
    p.curve(waitCumulative, { from: 0, to: 4 });
    p.line(4, 1, 5, 1, { cls: 'curve' });
    p.point(0, 0, { open: true });
    p.point(0, NO_WAIT);
    p.text(0, NO_WAIT / 2, `a jump of ${NO_WAIT}`, { cls: 'small', anchor: 'start', dx: 16, dy: 8 });
    return finish('jumpGraph', p, {
      id: 'cumulative-distribution-functions-jump',
      title: 'The graph of F for a waiting time that is exactly 0 with probability 0.3',
      desc: 'The graph is at 0 for every x below 0. At x = 0 there is an open dot at height 0 and a filled dot straight above it at height 0.3: a jump of 0.3. From the filled dot a curve rises smoothly to 1 at x = 4, and the graph stays at 1 after that.',
    }, ` data-jump="${NO_WAIT}"`);
  },
};
