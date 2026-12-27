// Figures for the Wilcoxon rank-sum test topic page (src/pages/courses/further-statistics/wilcoxon-rank-sum.html).
// Two are drawn from data printed on the page, so a picture cannot disagree with the working. The others show what the
// test assumes, and the smallest and largest rank sums. No description gives the decision of a test.
import { densityCurve, rankLine } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';

// Lesson 3: the masses, in grams, of conkers from two trees. Tree A gives the smaller sample.
export const CONKERS_TREE_A = [14.2, 15.5, 13.8, 16.1, 14.9];
export const CONKERS_TREE_B = [15.8, 17.1, 16.6, 15.2, 18.0, 16.9, 17.5];

/** Ranks of the values of both samples ranked together (no two values are equal in these data). */
const ranksAmong = (values, all) => values.map((v) => all.filter((x) => x < v).length + 1);

// Lesson 1: one skewed shape, x e^(-x), and the same shape slid along by 2. Its median is 1.678.
const skewedDensity = (x) => (x <= 0 ? 0 : x * Math.exp(-x));
export const SHIFT = 2;
export const SKEWED_MEDIAN = 1.678;

// Lesson 2: the drying times, in minutes, of two varnishes. P gives the smaller sample.
export const VARNISH_P = [41, 56, 38, 47];
export const VARNISH_Q = [52, 63, 49, 58, 44, 61];

export const FIGURES = {
  'wilcoxon-rank-sum-conkers': () => {
    const all = [...CONKERS_TREE_A, ...CONKERS_TREE_B];
    const ranksA = ranksAmong(CONKERS_TREE_A, all);
    const ranksB = ranksAmong(CONKERS_TREE_B, all);
    return rankLine({
      values: [...CONKERS_TREE_A.map((x, i) => ({ x, group: 'first', rank: ranksA[i] })), ...CONKERS_TREE_B.map((x, i) => ({ x, group: 'second', rank: ranksB[i] }))],
      labels: ['Tree A', 'Tree B'],
      xlabel: 'Mass of a conker in grams',
      id: 'wilcoxon-rank-sum-conkers',
      title: 'Twelve conker masses from two trees on one number line, each with its rank among all twelve',
      desc: 'A number line from 13 to 18 grams. The five conkers from tree A are filled dots and the seven from tree B are open squares. Above each conker is its rank among all twelve: the lightest gets rank 1 and the heaviest rank 12.',
    });
  },

  // ---- lesson 1: two populations that differ only by a shift ----
  'wilcoxon-rank-sum-shift': () => densityCurve({
    fn: skewedDensity,
    second: (x) => skewedDensity(x - SHIFT),
    legend: ['Population 1', 'Population 2'],
    domain: [0, 9],
    ymax: 0.62,
    spans: [{ from: SKEWED_MEDIAN, to: SKEWED_MEDIAN + SHIFT, y: 0.43, label: 'shift' }],
    xticks: [{ at: SKEWED_MEDIAN, text: 'median 1' }, { at: SKEWED_MEDIAN + SHIFT, text: 'median 2' }],
    xlabel: 'Value',
    id: 'wilcoxon-rank-sum-shift',
    title: 'Two skewed curves of the same shape, the second slid along to the right',
    desc: 'A solid curve rises quickly and has a long tail to the right. A dashed curve has exactly the same shape but starts further to the right. A dashed line marks the median of each, and an arrow between the two lines is labelled shift.',
  }),

  // ---- lesson 2: low ranks and high ranks ----
  'wilcoxon-rank-sum-low-and-high': () => {
    const s = sketch({
      figure: 'lowAndHighRanks',
      height: 330,
      id: 'wilcoxon-rank-sum-low-and-high',
      title: 'The ranks of a sample of 2 and a sample of 3, with the first sample all below and then all above the second',
      desc: 'Two lines of ranks from 1 to 5. On the top line the dots of the first sample have ranks 1 and 2, and the squares of the second sample have ranks 3, 4 and 5. On the bottom line the squares have ranks 1, 2 and 3 and the dots have ranks 4 and 5. The dots add up to 3 on the top line and to 9 on the bottom line.',
    });
    s.marker(40, 24, 'dot').text(56, 32, 'first sample', { anchor: 'start' }).marker(270, 24, 'square').text(286, 32, 'second sample', { anchor: 'start' });
    [{ y: 110, first: [1, 2], sum: '1 + 2 = 3' }, { y: 220, first: [4, 5], sum: '4 + 5 = 9' }].forEach(({ y, first, sum }, row) => {
      const place = s.numberLine({ y, from: 0.5, to: 5.5, ticks: [1, 2, 3, 4, 5], left: 20, right: 520 });
      for (const rank of [1, 2, 3, 4, 5]) s.marker(place(rank), y, first.includes(rank) ? 'dot' : 'square', { data: { row: row + 1, rank } });
      s.text(622, y - 14, 'dots add to').text(622, y + 16, sum, { size: 'normal' });
    });
    s.text(270, 294, 'Rank among all five', { size: 'normal', tone: 'alt' });
    return s.svg();
  },
  'wilcoxon-rank-sum-varnish': () => {
    const all = [...VARNISH_P, ...VARNISH_Q];
    const [ranksP, ranksQ] = [ranksAmong(VARNISH_P, all), ranksAmong(VARNISH_Q, all)];
    return rankLine({
      values: [...VARNISH_P.map((x, i) => ({ x, group: 'first', rank: ranksP[i] })), ...VARNISH_Q.map((x, i) => ({ x, group: 'second', rank: ranksQ[i] }))],
      labels: ['Varnish P', 'Varnish Q'],
      xlabel: 'Drying time in minutes',
      id: 'wilcoxon-rank-sum-varnish',
      title: 'Ten drying times of two varnishes on one number line, each with its rank among all ten',
      desc: 'A number line in minutes with ten marks, each with a rank from 1 to 10 above it, the smallest time first. Dots are varnish P, at 38, 41, 47 and 56 minutes. Squares are varnish Q, at 44, 49, 52, 58, 61 and 63 minutes. The dots are mostly towards the left.',
    });
  },
};
