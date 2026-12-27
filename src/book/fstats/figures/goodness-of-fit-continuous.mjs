// Figures for the Goodness of fit for continuous models topic page (src/pages/courses/further-statistics/goodness-of-fit-continuous.html).
// Lesson 3 shows the normal model for the bags of flour with its class boundaries marked and one class hatched, and the
// observed and expected numbers of tubes. The darts and the
// faults are drawn the same way, each class hatched. All are drawn from the model itself (the normal distribution function of
// scripts/fstats-distributions.mjs), so the pictures cannot disagree with the working. No description gives an answer to a
// question.
import { comparisonBars, densityCurve } from '../figure-lib.mjs';
import { normalCdf } from '../../../../scripts/fstats-distributions.mjs';

const roundTo2 = (value) => Math.round(value * 100) / 100;

/** Lesson 3's flour: M ~ N(500, 12^2) grams, with the boundaries of its classes. */
export const FLOUR_MEAN = 500;
export const FLOUR_SD = 12;
export const FLOUR_BOUNDARIES = [485, 495, 505, 515];
export const flourDensity = (x) => Math.exp(-(((x - FLOUR_MEAN) / FLOUR_SD) ** 2) / 2) / (FLOUR_SD * Math.sqrt(2 * Math.PI));

/** Lesson 3's tubes: L ~ N(80, 2.5^2) mm, 250 tubes, classes below 77, 77 to 79, 79 to 81, 81 to 83 and above 83. */
export const TUBE_MEAN = 80;
export const TUBE_SD = 2.5;
export const TUBE_BOUNDARIES = [77, 79, 81, 83];
export const TUBE_OBSERVED = [45, 52, 60, 50, 43];
const tubeTotal = TUBE_OBSERVED.reduce((total, count) => total + count, 0);
const tubeCumulative = [0, ...TUBE_BOUNDARIES.map((b) => normalCdf((b - TUBE_MEAN) / TUBE_SD)), 1];
export const TUBE_EXPECTED = TUBE_OBSERVED.map((_, i) => roundTo2(tubeTotal * (tubeCumulative[i + 1] - tubeCumulative[i])));

/** Lesson 2's darts: f(x) = x/18 for 0 <= x <= 6, with its classes and their probabilities in thirty-sixths. */
export const dartsDensity = (x) => (x < 0 || x > 6 ? NaN : x / 18);
export const DART_BOUNDARIES = [0, 2, 3, 4, 6];
export const DART_CLASSES = DART_BOUNDARIES.slice(1).map((to, i) => ({ from: DART_BOUNDARIES[i], to, area: `${to * to - DART_BOUNDARIES[i] * DART_BOUNDARIES[i]}/36` }));
/** Lesson 5's gaps between faults: an exponential model with rate 0.5, its classes, and the open last class. */
export const FAULT_RATE = 0.5;
export const FAULT_BOUNDARIES = [1, 2, 4, 6];
export const faultDensity = (x) => FAULT_RATE * Math.exp(-FAULT_RATE * x);

export const FIGURES = {
  // ---- lesson 3: the normal model with its classes marked ----
  'goodness-of-fit-continuous-classes': () => densityCurve({
    fn: flourDensity,
    domain: [464, 536],
    shade: [{ from: 495, to: 505 }],
    marks: FLOUR_BOUNDARIES.map((x) => ({ x, label: String(x) })),
    xticks: [470, 485, 495, 505, 515, 530],
    xlabel: 'Mass of a bag, in grams',
    id: 'goodness-of-fit-continuous-classes',
    title: 'The normal curve for the mass of a bag of flour, cut into five classes by four dashed lines',
    desc: 'A bell-shaped curve centred on 500 grams. Four dashed vertical lines, at 485, 495, 505 and 515 grams, cut the area under the curve into five classes. The class in the middle, between 495 and 505, is hatched: its share of the area is the probability that a bag falls in that class. The two end classes are the thin tails outside the outer lines and they run on without a limit.',
  }),

  // ---- lesson 3: observed and expected numbers of tubes ----
  'goodness-of-fit-continuous-tubes': () => comparisonBars({
    categories: ['below 77', '77 to 79', '79 to 81', '81 to 83', 'above 83'],
    observed: TUBE_OBSERVED,
    expected: TUBE_EXPECTED,
    xlabel: 'Length of a tube, in millimetres',
    ylabel: 'Tubes',
    yStep: 10,
    id: 'goodness-of-fit-continuous-tubes',
    title: 'Observed and expected numbers of tubes in each length class',
    desc: 'Pairs of bars for five length classes. In each pair the solid bar is the observed number of tubes and the hatched bar is the number a normal model expects. The expected bars are tallest in the middle class and fall away on both sides. The observed bars are flatter: the two end classes have solid bars well above their hatched bars, and the classes next to the middle have solid bars below their hatched bars.',
  }),

  // ---- lesson 2: each class is an area under the density ----
  'goodness-of-fit-continuous-darts': () => densityCurve({
    fn: dartsDensity,
    domain: [0, 6],
    ymax: 0.44,
    shade: [DART_CLASSES[0], DART_CLASSES[2]].map(({ from, to }) => ({ from, to })),
    shadeOther: [DART_CLASSES[1], DART_CLASSES[3]].map(({ from, to }) => ({ from, to })),
    xticks: DART_BOUNDARIES,
    callouts: DART_CLASSES.map(({ from, to, area }) => {
      const middle = (from + to) / 2;
      return { x: middle - 0.3, y: dartsDensity(middle) + 0.1, text: area, to: [middle + 0.1, dartsDensity(middle) * 0.6] };
    }),
    xlabel: 'Distance from the centre, x cm',
    ylabel: 'f(x)',
    id: 'goodness-of-fit-continuous-darts',
    title: 'The density for the darts, cut into four classes at 2, 3 and 4 cm, each labelled with its area',
    desc: 'A straight line rising from 0 at x = 0 to its highest at x = 6. The area under it is cut at 2, 3 and 4, and neighbouring classes are hatched in opposite directions. The areas are labelled 4/36, 5/36, 7/36 and 20/36.',
  }),

  // ---- lesson 5: the open last class ----
  'goodness-of-fit-continuous-open-tail': () => densityCurve({
    fn: faultDensity,
    domain: [0, 12],
    ymax: 0.76,
    shade: [{ from: 6, to: 12 }],
    marks: FAULT_BOUNDARIES.map((x) => ({ x, label: String(x) })),
    xticks: [0, 2, 4, 6, 8, 10, 12],
    callouts: [{ x: 9.2, y: 0.2, text: 'more than 6', to: [7, 0.007] }],
    xlabel: 'Time, x hours',
    ylabel: 'f(x)',
    id: 'goodness-of-fit-continuous-open-tail',
    title: 'The exponential density with rate 0.5, cut at 1, 2, 4 and 6, with the open last class hatched',
    desc: 'A curve that falls from its highest point at 0 towards the axis. Dashed lines at 1, 2, 4 and 6 cut it into classes. The last class, more than 6, is hatched. It is a very thin sliver, and it runs on to the right without an end.',
  }),
};
