// Figures for the Least squares regression lines topic page (src/pages/courses/further-statistics/regression.html).
// Each figure is drawn from the data printed on the page, and each line from the data's own sums (worked out here,
// not typed), so a picture cannot disagree with the working. No description gives an answer to a question.
import { scatter, scatterWithGuides } from '../figure-lib.mjs';

const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => sum(values) / values.length;
const S = (xs, ys) => sum(xs.map((x, i) => (x - mean(xs)) * (ys[i] - mean(ys))));
const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);
/** The least squares line of ys on xs as [intercept, gradient]. */
export const lineOf = (xs, ys) => {
  const gradient = S(xs, ys) / S(xs, xs);
  return [mean(ys) - gradient * mean(xs), gradient];
};

// Lesson 1: four points and their least squares line.
export const FOUR_X = [1, 2, 3, 4];
export const FOUR_Y = [3, 4, 8, 9];
// Lesson 4: parcels on six rounds and the minutes each round took.
export const PARCELS = [2, 4, 6, 8, 10, 12];
export const ROUND_MINUTES = [26, 32, 38, 37, 48, 53];
// Lesson 5: the masses of five loaves in grams and their baking times in minutes, and the coding.
export const LOAF_GRAMS = [210, 220, 240, 250, 280];
export const BAKE_MINUTES = [34, 36, 37, 36, 39];
// Lesson 6: six adults' heights and arm spans in centimetres.
export const HEIGHTS = [171, 169, 178, 165, 167, 170];
export const ARM_SPANS = [170, 167, 173, 164, 161, 173];

const round6 = (value) => Math.round(value * 1e6) / 1e6;
// Where the two line names sit on the lesson 6 figure: each nearer its own line (checked in the topic's unit test).
export const LINE_LABELS = [{ at: [161, 163.5], text: 'y on x' }, { at: [175.5, 176.5], text: 'x on y' }];
const [roundA, roundB] = lineOf(PARCELS, ROUND_MINUTES).map(round6);
const residuals = ROUND_MINUTES.map((y, i) => round6(y - (roundA + roundB * PARCELS[i])));

export const FIGURES = {
  'regression-squares': () => scatterWithGuides({
    points: pairs(FOUR_X, FOUR_Y),
    line: lineOf(FOUR_X, FOUR_Y).map(round6),
    residuals: true,
    x: [0, 5, 1],
    y: [0, 12, 2],
    xlabel: 'x',
    ylabel: 'y',
    id: 'regression-squares',
    title: 'Four points, a straight line, and the vertical distance from each point to the line',
    desc: 'Four points at x = 1, 2, 3 and 4 rise from left to right. A dashed straight line runs through the middle of them, with two points a little above it and two a little below. A short vertical line joins each point to the straight line.',
  }),

  'regression-residual-plot': () => scatter({
    points: pairs(PARCELS, residuals),
    x: [0, 14, 2],
    y: [-6, 4, 2],
    xlabel: 'Parcels, x',
    ylabel: 'Residual in minutes',
    id: 'regression-residual-plot',
    title: 'The residual of each of the six delivery rounds, plotted against the number of parcels',
    desc: 'Six points, one for each round. Five of them are close to the zero line, all within 2 minutes of it, with no pattern. The point at 8 parcels is far below the zero line, on its own.',
  }),

  'regression-decoded': () => scatter({
    points: pairs(LOAF_GRAMS, BAKE_MINUTES),
    line: lineOf(LOAF_GRAMS, BAKE_MINUTES).map(round6),
    x: [200, 290, 10],
    y: [30, 42, 2],
    xlabel: 'Mass in grams, x',
    ylabel: 'Baking time in minutes, y',
    id: 'regression-decoded',
    title: 'Five loaves\u2019 masses and baking times, with the regression line drawn in the original units',
    desc: 'Five points with masses from 210 to 280 grams and baking times from 34 to 39 minutes, rising gently from left to right. A dashed straight line runs through the middle of them.',
  }),

  'regression-both-lines': () => scatterWithGuides({
    points: pairs(HEIGHTS, ARM_SPANS),
    line: lineOf(HEIGHTS, ARM_SPANS).map(round6),
    lineOfXOnY: lineOf(ARM_SPANS, HEIGHTS).map(round6),
    meanLines: { x: mean(HEIGHTS), y: mean(ARM_SPANS) },
    meanPoint: true,
    lineLabels: LINE_LABELS,
    x: [160, 180, 5],
    y: [158, 178, 5],
    xlabel: 'Height in cm, x',
    ylabel: 'Arm span in cm, y',
    id: 'regression-both-lines',
    title: 'Six adults\u2019 heights and arm spans, with the two regression lines',
    desc: 'Six points rising from left to right. A dashed line, the line of y on x, and a solid line, the line of x on y, cross at the point marked with a square, where the dashed mean lines meet. The line of x on y is the steeper of the two.',
  }),
};
