// Figures for the Choosing a distribution topic page (src/pages/courses/a-level-statistics/choosing-model.html).
// Each is drawn from the numbers it shows: the bar charts from their probabilities (the binomial ones worked out here
// from n and p), the normal curve from its mean and standard deviation (normalCurve works out the curve itself), and
// the histogram from the practice data set's own values, which test-unit/stats-choosing-model.test.mjs counts again
// from the CSV. Each description gives the data, so a reader who cannot see the picture has the same information. The
// two question figures (the printed dice and the chart on 0 to 6) give their data and never the answer: whether the
// dice is fair, and which model the chart is, are the questions.
//
// Lesson 3 has no figure: it compares numbers from the calculator, and the bar charts of The normal approximation to
// the binomial already show the shapes it talks about. Lesson 4's chart hatches the bars that P(X >= 9) adds up, so a
// student sees why it is 1 minus the cumulative probability up to 8.
import { distributionBars, finish, frame, histogram, normalCurve } from '../figure-lib.mjs';
import { drawOver, picture, stroke, words, wordsOnHatch } from '../figure-extras.mjs';

/** n choose r, multiplied up one factor at a time so it stays a whole number for the small n used here. */
function choose(n, r) {
  let ways = 1;
  for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i;
  return ways;
}

/** The table [[x, P(X = x)], ...] of B(n, p), for x = 0 to n. */
export function binomialTable(n, p) {
  return Array.from({ length: n + 1 }, (_, x) => [x, choose(n, x) * p ** x * (1 - p) ** (n - x)]);
}

/** "P(X = 1) is 0.2000, ..." for a description. */
const listBars = (table, places = 4) => table.map(([x, probability]) => `P(X = ${x}) is ${probability.toFixed(places)}`).join(', ');

// Lesson 2: tmax_degC (the mean daily maximum temperature, in degrees Celsius) for the 30 Novembers at Oxford in the
// practice data set, 1991 to 2020, counted into classes 1 degree wide. The unit test counts them again from the CSV.
export const OXFORD_NOVEMBER_CLASSES = [[8, 9, 2], [9, 10, 7], [10, 11, 7], [11, 12, 8], [12, 13, 4], [13, 14, 2]];

// Lesson 2 question: the scores of 300 rolls of a dice made on a 3D printer (the page's own made-up data).
export const PRINTED_DICE_COUNTS = [31, 44, 50, 53, 55, 67];

// Lesson 4's worked example: the values that P(X >= 9) adds up, for B(17, 0.45).
export const AT_LEAST_NINE = [9, 10, 11, 12, 13, 14, 15, 16, 17];

// Lesson 2's help desk: the calls missed in each of 100 hours, as [calls, hours].
export const MISSED_CALLS = [[0, 40], [1, 35], [2, 20], [3, 5]];

/** An arrow straight down from (x, from) to (x, to). */
const downArrow = (x, from, to) => stroke(x, from, x, to - 12) + `<polygon class="arrowhead" points="${x},${to} ${x - 8},${to - 14} ${x + 8},${to - 14}"/>`;

/** A box with one or more lines of words in it. */
const wordBox = (x, y, width, lines, look = 'unit-cell') => `<rect class="${look}" x="${x}" y="${y}" width="${width}" height="${24 + lines.length * 34}" rx="10"/>`
  + lines.map((line, i) => words(x + width / 2, y + 38 + i * 34, line)).join('');

export const FIGURES = {
  // ---- lesson 1: the three questions as a chart to follow down ----
  'choosing-model-decision': () => picture('decision', {
    id: 'choosing-model-decision',
    title: 'The three questions for choosing a model, as a chart that is read from top to bottom',
    desc: 'Question 1, at the top: measured, or separate values? Measured leads to: check normal. Separate values leads to question 2: a count of successes, or one value from a list? A count leads to: check binomial. One value leads to: check uniform. All three lead to question 3: do the conditions hold? Yes leads to: use that model. No leads to: none of the three, say so.',
    height: 780,
  }, [
    wordBox(130, 16, 460, ['1. Measured, or separate values?']),
    downArrow(220, 74, 158), words(206, 122, 'separate', { anchor: 'end', alt: true }), downArrow(600, 74 + 76, 344),
    stroke(560, 74, 560, 150), stroke(560, 150, 600, 150), words(580, 122, 'measured', { anchor: 'start', alt: true }),
    wordBox(20, 158, 460, ['2. A count of successes,', 'or one value from a list?']),
    downArrow(120, 250, 344), words(134, 304, 'count', { anchor: 'start', alt: true }), downArrow(370, 250, 344), words(384, 304, 'value', { anchor: 'start', alt: true }),
    ...[[20, 'binomial'], [260, 'uniform'], [500, 'normal']].map(([x, model]) => wordBox(x, 344, 200, ['check', model], 'stat-bar')),
    ...[120, 360, 600].map((x) => downArrow(x, 436, 500)),
    wordBox(20, 500, 680, ['3. Do the conditions hold?']),
    downArrow(180, 558, 652), words(194, 612, 'yes', { anchor: 'start', alt: true }), downArrow(520, 558, 652), words(534, 612, 'no', { anchor: 'start', alt: true }),
    wordBox(60, 652, 240, ['use that model'], 'stat-bar'), wordBox(380, 652, 280, ['none of the three:', 'say so']),
  ].join('')),

  // ---- lesson 2: a count with a few small values, and the normal curve with the same mean and standard deviation ----
  'choosing-model-missed-calls': () => {
    const hours = MISSED_CALLS.reduce((total, [, count]) => total + count, 0);
    return distributionBars({
      table: MISSED_CALLS.map(([calls, count]) => [calls, count / hours]),
      xlabel: 'Calls missed in an hour',
      ylabel: 'Proportion of hours',
      yStep: 0.1,
      id: 'choosing-model-missed-calls',
      title: 'A bar chart of the number of calls a help desk misses in an hour',
      desc: `Four thin bars, with the proportion of the ${hours} hours on the vertical axis: ${MISSED_CALLS.map(([calls, count]) => `${calls} missed, ${count / hours}`).join('; ')}. The tallest bar is at 0, and there are no bars below 0.`,
    });
  },
  'choosing-model-missed-calls-normal': () => {
    const hours = MISSED_CALLS.reduce((total, [, count]) => total + count, 0);
    const mean = MISSED_CALLS.reduce((total, [calls, count]) => total + calls * count, 0) / hours;
    const sigma = Math.sqrt(MISSED_CALLS.reduce((total, [calls, count]) => total + (calls - mean) ** 2 * count, 0) / hours);
    const density = (x) => Math.exp(-(((x - mean) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI));
    const p = frame('normalCurve', { xmin: -3, xmax: 5, ymax: 0.5, xticks: [-2, -1, 0, 1, 2, 3, 4], xlabel: 'Calls missed in an hour', leftAxis: false, height: 400 });
    p.shade(density, () => 0, -3, 0, { cls: 'shade-hatch' }).curve(density, { samples: 400 });
    p.raw(`<g data-mean="${mean}" data-sigma="${sigma.toFixed(4)}">${stroke(p.X(0), p.Y(0), p.X(0), p.Y(density(0)), 'line')}</g>`);
    p.raw(words(110, 110, 'below 0:', { anchor: 'start' }) + words(110, 142, 'impossible', { anchor: 'start' }) + stroke(180, 156, p.X(-0.6), p.Y(0.05), 'tick'));
    return finish('normalCurve', p, {
      id: 'choosing-model-missed-calls-normal',
      title: 'The normal curve with mean 0.9 and standard deviation 0.89, with the area below 0 hatched',
      desc: 'A bell-shaped curve on a scale from -3 to 5 calls, highest at 0.9. The part of the area to the left of 0 is hatched and labelled impossible: about 16% of the whole area. The curve is above the axis everywhere from about -2 to 4, not only at 0, 1, 2 and 3.',
    });
  },

  // ---- lesson 4, worked example: the length that 12% of cables are longer than ----
  'choosing-model-cable-tail': () => {
    const [mu, sigma, edge] = [152, 8, 161.4];
    const drawn = normalCurve({
      mu,
      sigma,
      shade: [{ from: edge, to: mu + 4 * sigma }],
      xlabel: 'Length of a cable, c (centimetres)',
      id: 'choosing-model-cable-tail',
      title: 'The normal curve with mean 152 and standard deviation 8, with an upper tail hatched',
      desc: 'A bell-shaped curve, highest at 152 centimetres, with the axis marked from 128 to 176. The tail on the right, starting a little past 160 centimetres, is hatched and labelled 12%. All the rest of the area, on both sides of the mean, is labelled 88%.',
    });
    // 88% stands across the mean line: it names all of the plain area, on both sides of the mean.
    const centre = Number(/<line class="guide" x1="([\d.]+)"/.exec(drawn)[1]);
    return drawOver(drawn, words(560, 200, '12%') + stroke(548, 210, 510, 262, 'tick') + wordsOnHatch(centre, 230, '88%'));
  },

  // ---- lesson 1: the spinner with 5 equal sectors, a discrete uniform model ----
  'choosing-model-uniform': () => distributionBars({
    table: [1, 2, 3, 4, 5].map((s) => [s, 0.2]),
    xlabel: 'Score on the spinner, s',
    ylabel: 'P(S = s)',
    id: 'choosing-model-uniform',
    title: 'A bar chart of the score on a spinner with 5 equal sectors',
    desc: 'Five thin bars, at the scores 1, 2, 3, 4 and 5, with P(S = s) on the vertical axis. Every bar has the same height, 0.2.',
  }),

  // ---- lesson 1: the number of bulbs that flower, B(12, 0.85) ----
  'choosing-model-binomial': () => {
    const table = binomialTable(12, 0.85);
    return distributionBars({
      table,
      xlabel: 'Number of bulbs that flower, f',
      ylabel: 'P(F = f)',
      id: 'choosing-model-binomial',
      title: 'A bar chart of the binomial distribution with 12 trials and probability 0.85',
      desc: `Thirteen thin bars, one for each number of bulbs from 0 to 12, with P(F = f) on the vertical axis. The bars are almost zero up to 6, then rise to the two tallest, at 10 and 11 (the bar at 11 is a little taller), and drop at 12 to a bar about half as tall as the bar at 11, a little shorter than the bar at 9. The chart has a long tail to the left. The heights are: ${listBars(table).replaceAll('X =', 'F =')}.`,
    });
  },

  // ---- lesson 1: the journey time, N(38, 2.5 squared) ----
  'choosing-model-normal': () => normalCurve({
    mu: 38,
    sigma: 2.5,
    xlabel: 'Journey time, t (minutes)',
    id: 'choosing-model-normal',
    title: 'The normal curve with mean 38 and standard deviation 2.5',
    desc: 'A smooth bell-shaped curve, highest at 38 minutes, with a dashed line down from the peak to the axis. It is symmetrical about that line. The axis is marked at 30.5, 33, 35.5, 38, 40.5, 43 and 45.5 minutes: the mean and 1, 2 and 3 standard deviations either side.',
  }),

  // ---- lesson 2: tmax_degC for the 30 Novembers at Oxford ----
  'choosing-model-oxford-november': () => histogram({
    classes: OXFORD_NOVEMBER_CLASSES,
    xlabel: 'tmax_degC, Oxford, November (degrees Celsius)',
    id: 'choosing-model-oxford-november',
    title: 'A histogram of tmax_degC for the 30 Novembers at Oxford, 1991 to 2020',
    desc: 'Six bars of equal width, 1 degree each, from 8 to 14 degrees Celsius, with frequency density on the vertical axis. The frequencies are 8 to 9 degrees: 2, 9 to 10 degrees: 7, 10 to 11 degrees: 7, 11 to 12 degrees: 8, 12 to 13 degrees: 4, 13 to 14 degrees: 2.',
  }),

  // ---- lesson 2 question: is the printed dice fair? (the answer is not described) ----
  'choosing-model-printed-dice': () => distributionBars({
    table: PRINTED_DICE_COUNTS.map((count, i) => [i + 1, count / 300]),
    xlabel: 'Score on the dice',
    ylabel: 'Proportion of rolls',
    id: 'choosing-model-printed-dice',
    title: 'A bar chart of the results of 300 rolls of a dice made on a 3D printer',
    desc: `Six thin bars, at the scores 1 to 6, with the proportion of the 300 rolls on the vertical axis. The numbers of rolls are: ${PRINTED_DICE_COUNTS.map((count, i) => `score ${i + 1}: ${count}`).join(', ')}.`,
  }),

  // ---- lesson 4: P(X >= 9) for B(17, 0.45), the bars 9 to 17 hatched ----
  'choosing-model-at-least': () => {
    const table = binomialTable(17, 0.45);
    return distributionBars({
      table,
      highlight: AT_LEAST_NINE,
      xlabel: 'x',
      id: 'choosing-model-at-least',
      title: 'A bar chart of the binomial distribution with 17 trials and probability 0.45, with the bars from 9 to 17 hatched',
      desc: `Eighteen thin bars, one for each whole number from 0 to 17, with P(X = x) on the vertical axis. The bars from 9 to 17 are hatched: they are the values that P(X >= 9) adds up. The bars from 0 to 8 are plain: they make up P(X <= 8). The heights are: ${listBars(table)}.`,
    });
  },

  // ---- flip it: a uniform model on 1 to 4 ----
  'choosing-model-flip-uniform': () => distributionBars({
    table: [1, 2, 3, 4].map((x) => [x, 0.25]),
    xlabel: 'x',
    id: 'choosing-model-flip-uniform',
    title: 'A bar chart with four bars, at 1, 2, 3 and 4',
    desc: 'Four thin bars, at x = 1, 2, 3 and 4, with P(X = x) on the vertical axis. Every bar has the same height, 0.25.',
  }),

  // ---- flip it question: which model is this chart? (the model is not named) ----
  'choosing-model-which-chart': () => {
    const table = binomialTable(6, 0.5);
    return distributionBars({
      table,
      xlabel: 'x',
      id: 'choosing-model-which-chart',
      title: 'A bar chart of a probability distribution on the whole numbers 0 to 6',
      desc: `Seven thin bars, one for each whole number from 0 to 6, with P(X = x) on the vertical axis. The heights are: ${listBars(table)}.`,
    });
  },
};
