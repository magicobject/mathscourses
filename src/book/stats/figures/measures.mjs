// Figures for the "Location and spread" topic page (src/pages/courses/a-level-statistics/measures.html).
// Each is drawn from the data it shows, so a picture cannot disagree with the table or the working on the page. Each
// description gives every class and frequency (or every value of the box plot), so a reader who cannot see the picture
// has the same data. No title or description gives an answer: the question figures leave out the median, the quartiles
// found by interpolation, the interquartile range and every mean and standard deviation.
import { histogram, boxPlot } from '../figure-lib.mjs';

/** "0 to 2 minutes: 18, 2 to 5 minutes: 27, ..." for a description. */
const listClasses = (classes, unit) => classes.map(([lo, hi, f]) => `${lo} to ${hi} ${unit}: ${f}`).join(', ');

// The running example of lessons 2, 3 and 5: the lengths of 80 phone calls to a helpline.
export const CALL_CLASSES = [[0, 2, 18], [2, 5, 27], [5, 10, 22], [10, 20, 13]];

// The exam question's data: the delivery times of 60 parcels.
export const PARCEL_CLASSES = [[0, 4, 6], [4, 8, 19], [8, 12, 21], [12, 20, 11], [20, 30, 3]];

export const FIGURES = {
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
