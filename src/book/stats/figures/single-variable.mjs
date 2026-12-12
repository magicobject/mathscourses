// Figures for the "Diagrams for one variable" topic page (src/pages/courses/a-level-statistics/single-variable.html).
// Every figure is drawn from its data by src/book/stats/figure-lib.mjs, so a bar, a point or a box cannot disagree with
// the working on the page. The figures marked "from the data set" read the practice data set
// (src/book/stats/data-set/met-office-stations-v1.csv) at build time. A question figure's desc gives the data a reader
// needs (class boundaries and bar heights, or the five numbers of a box plot) but never the answer.
import { readFileSync } from 'node:fs';
import { histogram, boxPlot, cumulativeFrequency } from '../figure-lib.mjs';

const CSV = new URL('../data-set/met-office-stations-v1.csv', import.meta.url);

/** The values of one column of the clean data set for one station (and one month, if given), smallest first. Empty
 * cells (a missing sunshine value) are left out. */
export function stationValues(station, column, month = null) {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  const at = names.indexOf(column);
  if (at < 0) throw new Error(`single-variable figures: no column "${column}" in the data set`);
  return lines
    .map((line) => line.split(','))
    .filter((cells) => cells[0] === station && (month === null || Number(cells[2]) === month) && cells[at] !== '')
    .map((cells) => Number(cells[at]))
    .sort((a, b) => a - b);
}

/** Counts the values in each class lo <= x < hi. */
export function classCounts(values, bounds) {
  return bounds.slice(0, -1).map((lo, i) => [lo, bounds[i + 1], values.filter((v) => v >= lo && v < bounds[i + 1]).length]);
}

/** The five numbers of a box plot for 30 values in order, the way the page teaches it: the median is the mean of the
 * 15th and 16th values, the lower quartile the middle (8th) value of the lower 15, the upper quartile the middle (23rd)
 * value of the upper 15. */
export function fiveNumbersOfThirty(values) {
  if (values.length !== 30) throw new Error('fiveNumbersOfThirty: give exactly 30 values');
  return { min: values[0], q1: values[7], median: Math.round(((values[14] + values[15]) / 2) * 100) / 100, q3: values[22], max: values[29] };
}

/** "0 to 25 has height 1.48, 25 to 50 has height 2.6, ..." for a description. */
const listHeights = (classes) => classes.map(([lo, hi, f]) => `${lo} to ${hi} has height ${Math.round((f / (hi - lo)) * 1e6) / 1e6}`).join(', ');

// Upper class boundaries of the two data-set histograms.
export const LERWICK_SUNSHINE_BOUNDS = [0, 25, 50, 100, 150, 200, 270];
export const OXFORD_RAIN_BOUNDS = [0, 20, 40, 60, 80, 120, 200];

const januaryBox = (station) => {
  const five = fiveNumbersOfThirty(stationValues(station, 'tmax_degC', 1));
  const id = `single-variable-january-${station.toLowerCase()}`;
  return boxPlot({
    ...five,
    scale: { from: 4, to: 11, step: 1 },
    xlabel: `${station}, January: mean daily maximum (degrees Celsius)`,
    id,
    title: `Box plot of the mean daily maximum temperature in January at ${station}, 1991 to 2020`,
    desc: `A box plot of 30 values on a scale from 4 to 11 degrees Celsius. Smallest ${five.min}, lower quartile ${five.q1}, median ${five.median}, upper quartile ${five.q3}, largest ${five.max}.`,
  });
};

export const FIGURES = {
  // ---- lesson 1: the worked example's histogram (heights rounded to the nearest millimetre, so the bars start at .5) ----
  'single-variable-seedlings': () => histogram({
    classes: [[19.5, 29.5, 12], [29.5, 34.5, 15], [34.5, 39.5, 21], [39.5, 49.5, 24], [49.5, 69.5, 8]],
    xlabel: 'Height of a seedling (mm)',
    id: 'single-variable-seedlings',
    title: 'Histogram of the heights of 80 seedlings',
    desc: 'Five touching bars with frequency density on the vertical axis. The class boundaries are 19.5, 29.5, 34.5, 39.5, 49.5 and 69.5 millimetres, and the bar heights, from left to right, are 1.2, 3, 4.2, 2.4 and 0.4. The tallest bar is from 34.5 to 39.5, and the widest is from 49.5 to 69.5.',
  }),

  // ---- lesson 2: the worked example's histogram (part of a bar) ----
  'single-variable-journeys': () => histogram({
    classes: [[0, 10, 18], [10, 15, 27], [15, 20, 40], [20, 30, 45], [30, 50, 20]],
    xlabel: 'Journey time (minutes)',
    id: 'single-variable-journeys',
    title: 'Histogram of the journey times of 150 commuters',
    desc: 'Five touching bars with frequency density on the vertical axis. The class boundaries are 0, 10, 15, 20, 30 and 50 minutes, and the bar heights, from left to right, are 1.8, 5.4, 8, 4.5 and 1.',
  }),

  // ---- lesson 2: the worked example with a missing bar (the class from 5 to 10 minutes has no bar) ----
  'single-variable-calls-missing': () => histogram({
    classes: [[0, 2, 26], [2, 5, 51], [10, 20, 40], [20, 40, 25]],
    xlabel: 'Length of a call (minutes)',
    id: 'single-variable-calls-missing',
    title: 'Histogram of the lengths of 200 phone calls, with one bar missing',
    desc: 'Bars with frequency density on the vertical axis for the classes 0 to 2, 2 to 5, 10 to 20 and 20 to 40 minutes, with heights 13, 17, 4 and 1.25. There is a gap where the bar for 5 to 10 minutes should be.',
  }),

  // ---- check your knowledge, lesson 2: the total frequency from the areas ----
  'single-variable-q-total': () => histogram({
    classes: [[0, 4, 10], [4, 6, 17], [6, 10, 26], [10, 16, 12]],
    xlabel: 'Time to load a page (seconds)',
    id: 'single-variable-q-total',
    title: 'Histogram of the times taken to load a web page',
    desc: 'Four touching bars with frequency density on the vertical axis. The class boundaries are 0, 4, 6, 10 and 16 seconds, and the bar heights, from left to right, are 2.5, 8.5, 6.5 and 2.',
  }),

  // ---- lesson 4: the worked example's cumulative frequency graph ----
  'single-variable-museum': () => cumulativeFrequency({
    points: [[0, 0], [20, 10], [40, 36], [60, 74], [90, 104], [120, 120]],
    xStep: 10,
    yStep: 20,
    xlabel: 'Time spent in the museum (minutes)',
    id: 'single-variable-museum',
    title: 'Cumulative frequency graph of the times 120 visitors spent in a museum',
    desc: 'Six points joined by straight lines: (0, 0), (20, 10), (40, 36), (60, 74), (90, 104) and (120, 120). Each point is an upper class boundary and the number of visitors who spent that long or less. The graph is steepest between 40 and 60 minutes.',
  }),

  // ---- check your knowledge, lesson 4: the potatoes ----
  'single-variable-potatoes': () => cumulativeFrequency({
    points: [[80, 0], [120, 14], [140, 44], [160, 96], [200, 140], [260, 160]],
    xStep: 20,
    yStep: 20,
    xlabel: 'Mass of a potato (grams)',
    id: 'single-variable-potatoes',
    title: 'Cumulative frequency graph of the masses of 160 potatoes',
    desc: 'Six points joined by straight lines: (80, 0), (120, 14), (140, 44), (160, 96), (200, 140) and (260, 160). Each point is an upper class boundary and the number of potatoes of that mass or less.',
  }),

  // ---- lesson 5: two egg farms on one scale ----
  'single-variable-eggs-a': () => boxPlot({
    min: 48, q1: 56, median: 61, q3: 64, max: 73,
    scale: { from: 40, to: 85, step: 5 },
    xlabel: 'Farm A: mass of an egg (grams)',
    id: 'single-variable-eggs-a',
    title: 'Box plot of the masses of 40 eggs from farm A',
    desc: 'A box plot on a scale from 40 to 85 grams. Smallest 48, lower quartile 56, median 61, upper quartile 64, largest 73.',
  }),
  'single-variable-eggs-b': () => boxPlot({
    min: 45, q1: 52, median: 58, q3: 66, max: 79,
    scale: { from: 40, to: 85, step: 5 },
    xlabel: 'Farm B: mass of an egg (grams)',
    id: 'single-variable-eggs-b',
    title: 'Box plot of the masses of 40 eggs from farm B',
    desc: 'A box plot on a scale from 40 to 85 grams. Smallest 45, lower quartile 52, median 58, upper quartile 66, largest 79.',
  }),

  // ---- check your knowledge, lesson 5: the trout ----
  'single-variable-trout': () => boxPlot({
    min: 21, q1: 26, median: 29, q3: 33, max: 45,
    scale: { from: 15, to: 50, step: 5 },
    xlabel: 'Length of a trout (cm)',
    id: 'single-variable-trout',
    title: 'Box plot of the lengths of 120 trout',
    desc: 'A box plot on a scale from 15 to 50 centimetres. Smallest 21, lower quartile 26, median 29, upper quartile 33, largest 45.',
  }),

  // ---- lesson 6, from the data set: January at Lerwick and at Oxford, on one scale ----
  'single-variable-january-lerwick': () => januaryBox('Lerwick'),
  'single-variable-january-oxford': () => januaryBox('Oxford'),

  // ---- check your knowledge, lesson 6, from the data set: monthly sunshine at Lerwick ----
  'single-variable-lerwick-sunshine': () => {
    const classes = classCounts(stationValues('Lerwick', 'sun_hours'), LERWICK_SUNSHINE_BOUNDS);
    return histogram({
      classes,
      xlabel: 'Total sunshine in a month (hours)',
      id: 'single-variable-lerwick-sunshine',
      title: 'Histogram of the total sunshine in each of the 360 months at Lerwick, 1991 to 2020',
      desc: `Six touching bars with frequency density on the vertical axis. The class boundaries are ${LERWICK_SUNSHINE_BOUNDS.join(', ')} hours. The bar heights are: ${listHeights(classes)}.`,
    });
  },

  // ---- the flip: reading the table back from a histogram ----
  'single-variable-batteries': () => histogram({
    classes: [[0, 4, 14], [4, 6, 18], [6, 12, 24], [12, 20, 6]],
    xlabel: 'Battery life (hours)',
    id: 'single-variable-batteries',
    title: 'Histogram of the lives of a batch of batteries',
    desc: 'Four touching bars with frequency density on the vertical axis. The class boundaries are 0, 4, 6, 12 and 20 hours, and the bar heights, from left to right, are 3.5, 9, 4 and 0.75.',
  }),

  // ---- exam style, from the data set: monthly rainfall at Oxford ----
  'single-variable-oxford-rain': () => {
    const classes = classCounts(stationValues('Oxford', 'rain_mm'), OXFORD_RAIN_BOUNDS);
    return histogram({
      classes,
      xlabel: 'Total rainfall in a month (mm)',
      id: 'single-variable-oxford-rain',
      title: 'Histogram of the total rainfall in each of the 360 months at Oxford, 1991 to 2020',
      desc: `Six touching bars with frequency density on the vertical axis. The class boundaries are ${OXFORD_RAIN_BOUNDS.join(', ')} millimetres. The bar heights are: ${listHeights(classes)}.`,
    });
  },
};
