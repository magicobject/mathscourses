// Figures for The exponential distribution topic page (src/pages/courses/further-statistics/exponential-distribution.html).
// The events of lesson 1 are plotted from the gaps listed here, so the picture cannot disagree with the description, and
// the two densities of lesson 2 are drawn from their own formulae. No description gives a number a question asks for.
import { eventLine, densityCurve } from '../figure-lib.mjs';

/** Lesson 1: the times, in minutes from the start, of calls to a helpline that comes at random, about 3 an hour for 3 hours. */
export const CALL_TIMES = [12, 18, 45, 57, 63, 99, 114, 123, 156];
export const CALL_GAPS_MINUTES = CALL_TIMES.map((time, i) => time - (i === 0 ? 0 : CALL_TIMES[i - 1]));

/** Lesson 2: the density of an exponential wait for a rate, 0 below 0. */
export const exponentialDensity = (rate) => (x) => (x < 0 ? 0 : rate * Math.exp(-rate * x));
export const FAST_RATE = 2;
export const SLOW_RATE = 0.5;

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
};
