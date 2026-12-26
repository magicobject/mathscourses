// Figures for the "Location and spread" topic page (src/pages/courses/a-level-statistics/measures.html).
// Each is drawn from the data it shows, so a picture cannot disagree with the table or the working on the page. Each
// description gives every class and frequency (or every value of the box plot), so a reader who cannot see the picture
// has the same data. No title or description gives an answer: the question figures leave out the median, the quartiles
// found by interpolation, the interquartile range and every mean and standard deviation.
import { histogram, boxPlot, frame, finish } from '../figure-lib.mjs';
import { levelArrow, stroke, words } from '../figure-extras.mjs';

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

export const FIGURES = {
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
