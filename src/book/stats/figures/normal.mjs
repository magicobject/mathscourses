// Figures for the normal distribution topic page (src/pages/courses/a-level-statistics/normal.html).
// Each is drawn from the numbers it shows: the normal curves from their mean and standard deviation (normalCurve works
// out the curve itself), the histograms from their class frequencies, which each description lists in full so that a
// reader who cannot see the picture has the same data. The question figure (the Oxford rainfall) gives its data and
// never says what shape it has: that is the question.
import { histogram, normalCurve } from '../figure-lib.mjs';

/** "993 to 995 grams: 3, 995 to 997 grams: 8, ..." for a description. */
const listClasses = (classes, unit) => classes.map(([lo, hi, frequency]) => `${lo} to ${hi} ${unit}: ${frequency}`).join(', ');

// Lesson 1: 500 bags of rice from one machine (the page's own made-up data). The frequencies are the counts that
// N(1005, 4 squared) gives for 500 bags, rounded, where each end class also takes the tail beyond it (so the first
// class counts every bag under 995 grams: 3, where 993 to 995 alone would be 2). They add up to 500 and are
// symmetrical about 1005.
export const RICE_CLASSES = [
  [993, 995, 3], [995, 997, 8], [997, 999, 22], [999, 1001, 46], [1001, 1003, 75], [1003, 1005, 96],
  [1005, 1007, 96], [1007, 1009, 75], [1009, 1011, 46], [1011, 1013, 22], [1013, 1015, 8], [1015, 1017, 3],
];

// Lesson 5: the lengths of 200 leaves from one tree (the page's own made-up data).
export const LEAF_CLASSES = [[3, 4, 6], [4, 5, 28], [5, 6, 66], [6, 7, 68], [7, 8, 27], [8, 9, 5]];

// Lesson 5 question: the monthly rainfall at Oxford in the practice data set (rain_mm, all 360 months from 1991 to
// 2020), counted into these classes. test-unit/stats-normal.test.mjs counts them again from the CSV.
export const OXFORD_RAIN_CLASSES = [
  [0, 20, 40], [20, 40, 82], [40, 60, 94], [60, 80, 60], [80, 100, 51], [100, 120, 22], [120, 140, 6], [140, 160, 4], [160, 200, 1],
];

export const FIGURES = {
  // ---- lesson 1: the data that suggests a normal model ----
  'normal-rice-histogram': () => histogram({
    classes: RICE_CLASSES,
    xlabel: 'Mass of a bag (grams)',
    id: 'normal-rice-histogram',
    title: 'A histogram of the masses of 500 bags of rice',
    desc: `Twelve bars of equal width, 2 grams each, from 993 to 1017 grams, with frequency density on the vertical axis. The bars rise to the two tallest in the middle, either side of 1005 grams, and fall away the same on both sides. The frequencies are ${listClasses(RICE_CLASSES, 'grams')}.`,
  }),

  // ---- lesson 1: the model N(1005, 4 squared), with its points of inflection ----
  'normal-rice-curve': () => normalCurve({
    mu: 1005,
    sigma: 4,
    inflection: true,
    xlabel: 'Mass of a bag, x (grams)',
    id: 'normal-rice-curve',
    title: 'The normal curve with mean 1005 and standard deviation 4',
    desc: 'A bell-shaped curve, highest at 1005 grams, with a dashed line down from the peak to the axis. It is symmetrical about that line. The axis is marked at 993, 997, 1001, 1005, 1009, 1013 and 1017 grams: the mean and 1, 2 and 3 standard deviations either side. Dots mark the two points of inflection, at 1001 and 1009 grams. The curve is almost touching the axis beyond 993 and 1017 grams.',
  }),

  // ---- lesson 2: P(998 < X < 1008), the third worked example ----
  'normal-rice-between': () => normalCurve({
    mu: 1005,
    sigma: 4,
    shade: [{ from: 998, to: 1008 }],
    xlabel: 'Mass of a bag, x (grams)',
    id: 'normal-rice-between',
    title: 'The normal curve with mean 1005 and standard deviation 4, with the area from 998 to 1008 hatched',
    desc: 'The bell-shaped curve of the rice model, highest at 1005 grams, with the axis marked at 993, 997, 1001, 1005, 1009, 1013 and 1017 grams. The area under the curve from 998 grams to 1008 grams is hatched. It covers the peak and more of the curve on the left of the mean than on the right.',
  }),

  // ---- lesson 3: P(Z > -0.84), the second worked example ----
  'normal-standard-shaded': () => normalCurve({
    mu: 0,
    sigma: 1,
    shade: [{ from: -0.84 }],
    xlabel: 'z',
    id: 'normal-standard-shaded',
    title: 'The standard normal curve, with the area to the right of z = -0.84 hatched',
    desc: 'The bell-shaped curve of Z, highest at 0, with the axis marked at -3, -2, -1, 0, 1, 2 and 3. The area under the curve to the right of -0.84 is hatched: all of the right half and part of the left half.',
  }),

  // ---- lesson 5: a sample whose histogram looks normal ----
  'normal-leaves-histogram': () => histogram({
    classes: LEAF_CLASSES,
    xlabel: 'Length of a leaf (cm)',
    id: 'normal-leaves-histogram',
    title: 'A histogram of the lengths of 200 leaves',
    desc: `Six bars of equal width, 1 cm each, from 3 to 9 cm, with frequency density on the vertical axis. The two tallest bars are in the middle, from 5 to 7 cm, and the bars fall away on both sides, roughly the same on each side. The frequencies are ${listClasses(LEAF_CLASSES, 'cm')}.`,
  }),

  // ---- lesson 5 question: is a normal model reasonable for the Oxford rainfall? (the shape is not described) ----
  'normal-oxford-rain': () => histogram({
    classes: OXFORD_RAIN_CLASSES,
    xlabel: 'Monthly rainfall at Oxford (mm)',
    id: 'normal-oxford-rain',
    title: 'A histogram of the monthly rainfall at Oxford, 1991 to 2020',
    desc: `A histogram of all 360 months, with frequency density on the vertical axis. The classes are 20 mm wide up to 160 mm, and the last class is 40 mm wide. The frequencies are ${listClasses(OXFORD_RAIN_CLASSES, 'mm')}.`,
  }),
};
