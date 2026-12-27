// Figures for the "Location and spread" topic page (src/pages/courses/a-level-statistics/measures.html).
// Each is drawn from the data it shows, so a picture cannot disagree with the table or the working on the page. Each
// description gives every class and frequency (or every value of the box plot), so a reader who cannot see the picture
// has the same data. No title or description gives an answer: the question figures leave out the median, the quartiles
// found by interpolation, the interquartile range and every mean and standard deviation.
import { histogram, boxPlot, frame, finish } from '../figure-lib.mjs';
import { levelArrow, levelSpan, stroke, words } from '../figure-extras.mjs';

/** "0 to 2 minutes: 18, 2 to 5 minutes: 27, ..." for a description. */
const listClasses = (classes, unit) => classes.map(([lo, hi, f]) => `${lo} to ${hi} ${unit}: ${f}`).join(', ');

// The running example of lessons 2, 3 and 5: the lengths of 80 phone calls to a helpline.
export const CALL_CLASSES = [[0, 2, 18], [2, 5, 27], [5, 10, 22], [10, 20, 13]];

// The exam question's data: the delivery times of 60 parcels.
export const PARCEL_CLASSES = [[0, 4, 6], [4, 8, 19], [8, 12, 21], [12, 20, 11], [20, 30, 3]];

// Lesson 4: the two sets with the same mean, and the worked example whose deviations are drawn as arrows.
export const NARROW_SET = [6, 7, 8, 9, 10];
export const WIDE_SET = [2, 5, 8, 11, 14];
export const DEVIATION_SET = [6, 9, 11, 4, 10];

const meanOf = (values) => values.reduce((total, value) => total + value, 0) / values.length;
const dot = (p, value, y) => `<circle class="pt" data-value="${value}" cx="${p.X(value).toFixed(2)}" cy="${y.toFixed(2)}" r="9"/>`;

// Lesson 6: five invented values, then the same with 7 added to each, then the first set doubled. No question uses them.
export const CODED_SET = [3, 4, 5, 7, 11];

// Lesson 8's worked example: seven load times in seconds, in the order the page gives them.
export const LOAD_TIMES = [1.2, 1.4, 1.3, 1.1, 1.5, 1.3, 9.8];

const rangeOf = (values) => Math.max(...values) - Math.min(...values);

/** Two rows of dots on one scale: a set before a change and after it, each with its mean marked and its range measured. */
function beforeAndAfter({ change, changeWords, id, title, desc }) {
  const after = CODED_SET.map(change);
  const p = frame('beforeAndAfter', { xmin: 0, xmax: 24, ymax: 1, xticks: [0, 4, 8, 12, 16, 20, 24], xlabel: 'Value', height: 480, leftAxis: false });
  for (const [name, values, y] of [['before', CODED_SET, 110], [changeWords, after, 300]]) {
    const mean = meanOf(values);
    const [low, high] = [Math.min(...values), Math.max(...values)];
    p.raw(words(p.X(0) - 60, y - 60, name, { anchor: 'start', alt: true }));
    p.raw(`<g data-row="${name}" data-mean="${mean}" data-range="${rangeOf(values)}">${stroke(p.X(0), y, p.X(24), y, 'tick')}${stroke(p.X(mean), y - 22, p.X(mean), y + 16, 'line')}${values.map((value) => dot(p, value, y)).join('')}${levelSpan(p.X(low), p.X(high), y + 34)}</g>`);
    p.raw(words(p.X(mean), y - 32, `mean ${mean}`, { size: 'small' }) + words(p.X((low + high) / 2), y + 66, `range ${rangeOf(values)}`, { size: 'small' }));
  }
  return finish('beforeAndAfter', p, { id, title, desc: desc(after) });
}

export const FIGURES = {
  // ---- lesson 3, worked example: the positions of the quartiles, the median and the 90th percentile, read off ----
  'measures-calls-read-off': () => {
    const points = CALL_CLASSES.reduce((list, [, upper, frequency]) => [...list, [upper, list.at(-1)[1] + frequency]], [[0, 0]]);
    const total = points.at(-1)[1];
    const p = frame('readOffs', { xmin: 0, xmax: 20, ymax: 80, xticks: [0, 2, 5, 10, 20], yticks: [20, 40, 60, 72, 80], xlabel: 'Length of call, t (minutes)', ylabel: 'Calls that long or shorter' });
    for (const [name, share] of [['Q_1', 0.25], ['Q_2', 0.5], ['Q_3', 0.75], ['P_90', 0.9]]) {
      const height = share * total;
      const i = points.findIndex(([, cf]) => cf >= height);
      const [[lower, before], [upper, through]] = [points[i - 1], points[i]];
      const value = lower + ((height - before) / (through - before)) * (upper - lower);
      p.raw(`<g data-read-off="${height}" data-read-value="${value.toFixed(2)}">${stroke(p.X(0), p.Y(height), p.X(value), p.Y(height), 'guide')}${stroke(p.X(value), p.Y(height), p.X(value), p.Y(0), 'guide')}</g>`);
      p.raw(words(p.X(value) + 6, p.Y(0) - 12, name, { anchor: 'start', alt: true }));
    }
    p.raw(`<polyline class="curve" points="${points.map(([x, cf]) => `${p.X(x).toFixed(2)},${p.Y(cf).toFixed(2)}`).join(' ')}"/>`);
    for (const [x, cf] of points) p.raw(`<circle class="pt" data-x="${x}" data-cf="${cf}" cx="${p.X(x).toFixed(2)}" cy="${p.Y(cf).toFixed(2)}" r="6"/>`);
    return finish('readOffs', p, {
      id: 'measures-calls-read-off',
      title: 'The cumulative frequency graph of the 80 calls, with the quartiles, the median and the 90th percentile read off',
      desc: 'Five points joined by straight lines: (0, 0), (2, 18), (5, 45), (10, 67) and (20, 80). Dashed lines run across from the heights 20, 40, 60 and 72 to the graph, then straight down to the time axis. Their feet are labelled, from left to right, Q1, Q2, Q3 and P90. Q1 and Q2 lie between 2 and 5 minutes, Q3 between 5 and 10, and P90 between 10 and 20.',
    });
  },

  // ---- lesson 6: adding slides the data along, multiplying stretches it ----
  'measures-adding': () => beforeAndAfter({
    change: (value) => value + 7,
    changeWords: '7 added to every value',
    id: 'measures-adding',
    title: 'Five values, and the same five values with 7 added to each',
    desc: (after) => `Two rows of dots on one scale from 0 to 24. The first row is ${CODED_SET.join(', ')}, with mean ${meanOf(CODED_SET)} and range ${rangeOf(CODED_SET)}. The second row, with 7 added to every value, is ${after.join(', ')}, with mean ${meanOf(after)} and range ${rangeOf(after)}. The second row is the first moved along, with the same gaps.`,
  }),
  'measures-multiplying': () => beforeAndAfter({
    change: (value) => value * 2,
    changeWords: 'every value multiplied by 2',
    id: 'measures-multiplying',
    title: 'The same five values, and each of them multiplied by 2',
    desc: (after) => `Two rows of dots on one scale from 0 to 24. The first row is ${CODED_SET.join(', ')}, with mean ${meanOf(CODED_SET)} and range ${rangeOf(CODED_SET)}. The second row, with every value multiplied by 2, is ${after.join(', ')}, with mean ${meanOf(after)} and range ${rangeOf(after)}. Every gap in the second row is twice as long.`,
  }),

  // ---- lesson 8, worked example: one extreme value pulls the mean out ----
  'measures-extreme-value': () => {
    const median = [...LOAD_TIMES].sort((a, b) => a - b)[3];
    const mean = meanOf(LOAD_TIMES);
    const p = frame('extremeValue', { xmin: 0, xmax: 10, ymax: 1, xticks: [0, 2, 4, 6, 8, 10], xlabel: 'Load time (seconds)', height: 420, leftAxis: false });
    for (const [name, at, anchor, shift] of [['median 1.3', median, 'end', -8], ['mean 2.51', mean, 'start', 8]]) {
      p.raw(`<g data-average="${at.toFixed(2)}">${stroke(p.X(at), 40, p.X(at), p.Y(0), 'guide')}</g>` + words(p.X(at) + shift, 52, name, { anchor, alt: true }));
    }
    LOAD_TIMES.forEach((time, i) => p.raw(`<circle class="pt" data-value="${time}" cx="${p.X(time).toFixed(2)}" cy="${90 + i * 34}" r="8"/>`));
    return finish('extremeValue', p, {
      id: 'measures-extreme-value',
      title: 'Seven load times, with their median and their mean marked',
      desc: `Seven dots on a scale from 0 to 10 seconds, one to a row, at ${LOAD_TIMES.join(', ')}. Six are bunched between 1.1 and 1.5 and one is far to the right, at 9.8. A dashed line at the median, 1.3, runs through the bunch. A dashed line at the mean, 2.51, is to the right of the bunch, where there are no dots.`,
    });
  },

  // ---- lesson 4: the same mean, a different spread ----
  'measures-same-mean': () => {
    const mean = meanOf(NARROW_SET);
    if (meanOf(WIDE_SET) !== mean) throw new Error('measures-same-mean: the two sets must have the same mean');
    const p = frame('dotPlots', { xmin: 0, xmax: 16, ymax: 1, xticks: [0, 2, 4, 6, 8, 10, 12, 14, 16], xlabel: 'Value', height: 380, leftAxis: false });
    const rows = [['First set', NARROW_SET, p.Y(0.66)], ['Second set', WIDE_SET, p.Y(0.2)]];
    p.raw(`<g data-mean="${mean}">${stroke(p.X(mean), p.Y(0.95), p.X(mean), p.Y(0), 'guide')}</g>`);
    p.raw(words(p.X(mean), p.Y(0.95) - 12, `mean ${mean}`, { alt: true }));
    for (const [name, values, y] of rows) {
      p.raw(stroke(p.X(0), y, p.X(16), y, 'tick'));
      p.raw(`<g data-set="${name}">${values.map((value) => dot(p, value, y)).join('')}</g>`);
      p.raw(words(p.X(0), y - 22, name, { anchor: 'start', size: 'small' }));
    }
    return finish('dotPlots', p, {
      id: 'measures-same-mean',
      title: 'Two sets of five values with the same mean and a different spread',
      desc: `Two rows of dots on one scale from 0 to 16, with a dashed line through both rows at the mean, ${mean}. The first set, ${NARROW_SET.join(', ')}, is bunched close to the line. The second set, ${WIDE_SET.join(', ')}, reaches much further out on both sides.`,
    });
  },

  // ---- lesson 4: each deviation as an arrow from the mean ----
  'measures-deviations': () => {
    const mean = meanOf(DEVIATION_SET);
    const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
    const p = frame('deviations', { xmin: 2, xmax: 13, ymax: 1, xticks: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], xlabel: 'Value', height: 500, leftAxis: false });
    p.raw(`<g data-mean="${mean}">${stroke(p.X(mean), p.Y(0.98), p.X(mean), p.Y(0), 'guide')}</g>`);
    p.raw(words(p.X(mean), p.Y(0.98) - 10, `mean ${mean}`, { alt: true }));
    DEVIATION_SET.forEach((value, i) => {
      const y = p.Y(0.82 - i * 0.18);
      const deviation = value - mean;
      p.raw(`<g data-deviation="${deviation}">${levelArrow(p.X(mean), p.X(value) - Math.sign(deviation) * 9, y)}${dot(p, value, y)}</g>`);
      p.raw(words(p.X(value) + Math.sign(deviation) * 18, y + 8, signed(deviation), { anchor: deviation > 0 ? 'start' : 'end' }));
    });
    return finish('deviations', p, {
      id: 'measures-deviations',
      title: 'The deviations of 6, 9, 11, 4 and 10 from their mean, as arrows',
      desc: `Five dots, one to a row, on a scale from 2 to 13, with a dashed line at the mean, ${mean}. An arrow runs from the mean to each dot, labelled with the deviation: ${DEVIATION_SET.map((value) => `${value} has ${signed(value - mean)}`).join(', ')}. The two arrows to the left have a total length of 6, and so do the three to the right.`,
    });
  },

  // ---- lessons 2 and 3: the running example (the worked examples give the same numbers in a table) ----
  'measures-calls': () => histogram({
    classes: CALL_CLASSES,
    xlabel: 'Length of call, t (minutes)',
    id: 'measures-calls',
    title: 'A histogram of the lengths of 80 phone calls',
    desc: `Four bars of unequal width, with frequency density on the vertical axis, so the area of each bar is its frequency. The classes and frequencies are: ${listClasses(CALL_CLASSES, 'minutes')}. The bars for 0 to 2 and 2 to 5 minutes are the tallest, both at frequency density 9, and the bars fall away to the right, with a long tail of longer calls.`,
  }),

  // ---- lesson 3 question: the interquartile range read from a box plot ----
  'measures-bus-box': () => boxPlot({
    min: 12, q1: 27, median: 33, q3: 41.5, max: 58,
    scale: { from: 10, to: 60, step: 10 },
    xlabel: 'Journey time (minutes)',
    id: 'measures-bus-box',
    title: 'A box plot of the journey times on a bus route',
    desc: 'A box plot on a scale from 10 to 60 minutes. The lowest time is 12 minutes, the lower quartile 27 minutes, the median 33 minutes, the upper quartile 41.5 minutes and the highest time 58 minutes.',
  }),

  // ---- exam question 3: the data for the question, as a histogram ----
  'measures-parcels': () => histogram({
    classes: PARCEL_CLASSES,
    xlabel: 'Delivery time, t (hours)',
    id: 'measures-parcels',
    title: 'A histogram of the delivery times of 60 parcels',
    desc: `Five bars, not all the same width, with frequency density on the vertical axis, so the area of each bar is its frequency. The classes and frequencies are: ${listClasses(PARCEL_CLASSES, 'hours')}.`,
  }),
};
