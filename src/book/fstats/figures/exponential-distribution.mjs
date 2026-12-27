// Figures for The exponential distribution topic page (src/pages/courses/further-statistics/exponential-distribution.html).
// The events of lesson 1 are plotted from the gaps listed here, so the picture cannot disagree with the description, and
// the two densities of lesson 2 are drawn from their own formulae. In lesson 6 the tail is moved back to 0 and divided by its
// own area, so the picture shows by calculation that it lands on the density it was cut from. No description gives a number a question asks for.
import { eventLine, densityCurve } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';

/** Lesson 1: the times, in minutes from the start, of calls to a helpline that comes at random, about 3 an hour for 3 hours. */
export const CALL_TIMES = [12, 18, 45, 57, 63, 99, 114, 123, 156];
export const CALL_GAPS_MINUTES = CALL_TIMES.map((time, i) => time - (i === 0 ? 0 : CALL_TIMES[i - 1]));

/** Lesson 2: the density of an exponential wait for a rate, 0 below 0. */
export const exponentialDensity = (rate) => (x) => (x < 0 ? 0 : rate * Math.exp(-rate * x));
/** P(X <= x) for an exponential wait. */
export const exponentialCdf = (rate, x) => (x <= 0 ? 0 : 1 - Math.exp(-rate * x));
export const FAST_RATE = 2;
export const SLOW_RATE = 0.5;

/** Lesson 6: the wait for a call, X ~ Exp(0.2), when no call has come in the first 5 minutes. */
export const MEMORY_RATE = 0.2;
export const MINUTES_WAITED = 5;
export const waitDensity = exponentialDensity(MEMORY_RATE);
/** The part of the density beyond the minutes waited, moved back to start at 0: its area is P(X > 5), not 1. */
export const movedTail = (x) => waitDensity(x + MINUTES_WAITED);
/** The same tail divided by its area, so that it is a density again: the density of the further wait. */
export const furtherWaitDensity = (x) => movedTail(x) / (1 - exponentialCdf(MEMORY_RATE, MINUTES_WAITED));

/** Lesson 2: the wait for a bus, X ~ Exp(0.25), cut at a value x. Lesson 3: the median and the mean of Exp(0.45). */
export const BUS_RATE = 0.25;
export const CUT = 4;
export const MEDIAN_RATE = 0.45;
export const MEDIAN_WAIT = Math.log(2) / MEDIAN_RATE;
export const MEAN_WAIT = 1 / MEDIAN_RATE;
/** Lesson 5: calls in one hour, in minutes from now, and a window with none of them in it. */
export const CALLS_IN_HOUR = [27, 38, 55];
export const EMPTY_WINDOW = 20;

export const FIGURES = {
  // ---- lesson 1: events at random, with the gaps between them ----
  'exponential-distribution-gaps': () => eventLine({
    length: 180,
    tickEvery: 15,
    events: CALL_TIMES,
    unitLabel: 'Time (minutes)',
    id: 'exponential-distribution-gaps',
    title: 'Nine calls arriving at random over three hours, with the gaps between them',
    desc: 'A time line from 0 to 180 minutes with a diamond for each call, at 12, 18, 45, 57, 63, 99, 114, 123 and 156 minutes. The gaps between one call and the next are very uneven: several are short and a few are long. These gaps, and the wait from the start to the first call, are the waiting times that an exponential distribution describes.',
  }),

  // ---- lesson 2: two exponential densities, with a different rate ----
  'exponential-distribution-densities': () => densityCurve({
    fn: exponentialDensity(FAST_RATE),
    second: exponentialDensity(SLOW_RATE),
    legend: ['Larger rate', 'Smaller rate'],
    domain: [0, 6],
    xticks: [0, 1, 2, 3, 4, 5, 6],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'exponential-distribution-densities',
    title: 'Two exponential densities, one with a larger rate and one with a smaller rate',
    desc: 'Two curves start at x = 0 and fall steadily towards 0 as x grows, never touching the axis. The curve for the larger rate starts higher and falls faster, so most of its area is close to 0. The curve for the smaller rate starts lower and falls slowly, with a long tail to the right.',
  }),

  // ---- lesson 6: the tail beyond the time waited, then the same tail as a density of its own ----
  'exponential-distribution-tail': () => densityCurve({
    fn: waitDensity,
    domain: [0, 20],
    ymax: 0.24,
    shade: [{ from: MINUTES_WAITED, to: 20 }],
    xticks: [0, 5, 10, 15, 20],
    callouts: [{ x: 11, y: 0.13, text: 'the waits that are still possible', to: [7, waitDensity(7) * 0.55] }],
    xlabel: 'Whole wait, x minutes',
    ylabel: 'f(x)',
    id: 'exponential-distribution-tail',
    title: 'The density of the whole wait, with the part beyond the minutes already waited hatched',
    desc: 'A curve starts at its highest at 0 and falls steadily towards the axis. The region under it from 5 minutes onwards is hatched and labelled: the waits that are still possible. The region from 0 to 5 minutes is plain, because those waits did not happen.',
  }),
  'exponential-distribution-tail-moved': () => densityCurve({
    fn: waitDensity,
    second: furtherWaitDensity,
    third: movedTail,
    legend: ['Density of the whole wait', 'Tail scaled up to area 1', 'Tail moved back to 0'],
    domain: [0, 20],
    ymax: 0.24,
    xticks: [0, 5, 10, 15, 20],
    xlabel: 'Minutes',
    ylabel: 'Density',
    id: 'exponential-distribution-tail-moved',
    title: 'The tail moved back to start at 0, then scaled up: it lies exactly on the first curve',
    desc: 'Three curves on one axis. The lowest, dotted, is the hatched tail of the picture before, moved back so that it starts at 0. The dashed curve is that tail scaled up until the area under it is 1. The dashed curve lies exactly on the solid curve, which is the density of the whole wait, all the way along.',
  }).replaceAll('class="curve"', 'class="curve" style="stroke-width:12;stroke-opacity:.6"').replaceAll('class="curve-b"', 'class="curve-b" style="stroke-width:3"'), // dark dashes along the middle of a wide, lighter solid curve, so both show (3:1 or better each way)

  // ---- lesson 2: the two areas either side of x ----
  'exponential-distribution-two-areas': () => densityCurve({
    fn: exponentialDensity(BUS_RATE),
    domain: [0, 16],
    ymax: 0.28,
    shade: [{ from: 0, to: CUT }],
    shadeOther: [{ from: CUT, to: 16 }],
    xticks: [0, { at: CUT, text: 'x' }],
    callouts: [
      { x: 5, y: 0.22, text: 'F(x) = 1 \u2212 e^(\u2212\u03bbx)', to: [2.4, 0.09], anchor: 'start' },
      { x: 8.4, y: 0.12, text: 'P(X > x) = e^(\u2212\u03bbx)', to: [6.2, 0.03], anchor: 'start' },
    ],
    xlabel: 'Wait',
    ylabel: 'f(x)',
    id: 'exponential-distribution-two-areas',
    title: 'An exponential density cut at x, with the area on each side hatched its own way',
    desc: 'A curve that starts at its highest point at 0 and falls towards the axis. The area from 0 to x is hatched one way and labelled F(x) = 1 minus e to the minus lambda x. The tail beyond x is hatched the other way and labelled P(X > x) = e to the minus lambda x. Together they are the whole area under the curve.',
  }),

  // ---- lesson 3: the median is to the left of the mean ----
  'exponential-distribution-median-mean': () => densityCurve({
    fn: exponentialDensity(MEDIAN_RATE),
    domain: [0, 7],
    ymax: 0.52,
    shade: [{ from: 0, to: MEDIAN_WAIT }],
    points: [MEDIAN_WAIT, MEAN_WAIT],
    xticks: [0],
    callouts: [
      { x: 1.9, y: 0.41, text: 'median: half the area is hatched', to: [MEDIAN_WAIT, exponentialDensity(MEDIAN_RATE)(MEDIAN_WAIT)], anchor: 'start' },
      { x: 2.9, y: 0.28, text: 'mean: 1/\u03bb', to: [MEAN_WAIT, exponentialDensity(MEDIAN_RATE)(MEAN_WAIT)], anchor: 'start' },
    ],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'exponential-distribution-median-mean',
    title: 'An exponential density with its median and its mean marked',
    desc: 'A curve that falls from its highest point at 0, with a long tail to the right. A dot marks the median, and the area to the left of it, half of the whole, is hatched. A second dot, further to the right, marks the mean, 1 over lambda.',
  }),

  // ---- lesson 5: a long wait is an empty window ----
  'exponential-distribution-empty-window': () => {
    const s = sketch({
      figure: 'emptyWindow',
      height: 270,
      data: { window: EMPTY_WINDOW },
      id: 'exponential-distribution-empty-window',
      title: 'A time line on which the first event comes after a window of length t with no events in it',
      desc: 'A time line starting at 0, with three diamonds for events, the first of them a little after t. A bracket from 0 to t says no events here. An arrow above it runs from 0 to the first diamond and says the wait, X. The arrow is longer than the bracket.',
    });
    const place = s.numberLine({ y: 180, from: 0, to: 60, ticks: [{ at: 0, text: '0' }, { at: EMPTY_WINDOW, text: 't' }], name: 'Time' });
    s.bracket(place(0), place(EMPTY_WINDOW), 140, 'no events here', { side: 'above' });
    s.text(place(CALLS_IN_HOUR[0] / 2), 48, 'the wait, X');
    s.arrow(place(0), 66, place(CALLS_IN_HOUR[0]), 66, { data: { wait: CALLS_IN_HOUR[0] } });
    s.line(place(CALLS_IN_HOUR[0]), 66, place(CALLS_IN_HOUR[0]), 168, { look: 'guide' });
    for (const at of CALLS_IN_HOUR) s.marker(place(at), 180, 'diamond', { data: { at } });
    return s.svg();
  },
};
