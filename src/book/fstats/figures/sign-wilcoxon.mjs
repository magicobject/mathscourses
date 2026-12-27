// Figures for the sign test and Wilcoxon signed-rank test topic page (src/pages/courses/further-statistics/sign-wilcoxon.html).
// The batteries are drawn from the data printed on the page, and the bars from the binomial distribution itself, so a
// picture cannot disagree with the working. No description gives a sum of ranks or a decision.
import { distributionBars, rankLine } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';
import { binomialPmf } from '../../../../scripts/fstats-distributions.mjs';

// Lesson 3: the lives of eight batteries, in hours, against a median of 50 hours in H0.
export const BATTERY_MEDIAN = 50;
export const BATTERY_HOURS = [57.3, 46.1, 61.2, 53.4, 44.8, 58.6, 51.9, 64.0];

/** Ranks of the sizes of the differences from the median (no two sizes are equal in these data). */
const ranksOfSizes = (differences) => differences.map((d) => differences.filter((e) => Math.abs(e) < Math.abs(d)).length + 1);

// Lesson 2: the number of plus signs if H0 is true, for the 8 seedlings and for the 15 values of the critical region.
const plusSigns = (n) => Array.from({ length: n + 1 }, (_, x) => [x, binomialPmf(x, n, 0.5)]);
export const SEEDLING_TAIL = [0, 1, 2];
export const FIFTEEN_REGION = [0, 1, 2, 3, 12, 13, 14, 15];

// Lesson 5: three shapes of population. Each is drawn to its own height; median is where half its area lies below.
export const SHAPES = [
  { name: 'skewed', test: 'sign test', height: (x) => x * Math.exp(1 - x), from: 0, to: 7, median: 1.678 },
  { name: 'symmetric', test: 'signed-rank', height: (x) => Math.exp(-Math.pow(x / 2.2, 8)), from: -3.5, to: 3.5, median: 0 },
  { name: 'normal', test: 't-test', height: (x) => Math.exp(-(x * x) / 2), from: -3.5, to: 3.5, median: 0 },
];

export const FIGURES = {
  'sign-wilcoxon-batteries': () => {
    const differences = BATTERY_HOURS.map((hours) => hours - BATTERY_MEDIAN);
    const ranks = ranksOfSizes(differences);
    return rankLine({
      values: BATTERY_HOURS.map((x, i) => ({ x, group: differences[i] > 0 ? 'first' : 'second', rank: ranks[i] })),
      centre: BATTERY_MEDIAN,
      labels: ['Above 50 hours', 'Below 50 hours'],
      xlabel: 'Life of a battery in hours',
      id: 'sign-wilcoxon-batteries',
      title: 'Eight battery lives on a number line, each with the rank of its distance from 50 hours',
      desc: 'A number line from 40 to 65 hours with a dashed upright line at 50. Six batteries lie above 50, drawn as filled dots, and two lie below, drawn as open squares. Above each battery is the rank of its distance from 50: the closest gets rank 1 and the farthest rank 8.',
    });
  },

  // ---- lesson 2: a p-value as a tail, and a critical region with two ends ----
  'sign-wilcoxon-seedlings': () => distributionBars({
    table: plusSigns(8),
    highlight: SEEDLING_TAIL,
    xlabel: 'Plus signs out of 8, x',
    id: 'sign-wilcoxon-seedlings',
    title: 'A bar chart of B(8, 0.5), with the bars for at most 2 plus signs hatched',
    desc: 'Nine bars, for 0 to 8 plus signs, the same on both sides of the tallest at 4. The bars at 0, 1 and 2 are hatched: together they are the p-value.',
  }),
  'sign-wilcoxon-two-ends': () => distributionBars({
    table: plusSigns(15),
    highlight: FIFTEEN_REGION,
    xlabel: 'Plus signs out of 15, x',
    id: 'sign-wilcoxon-two-ends',
    title: 'A bar chart of B(15, 0.5), with both ends of the critical region hatched',
    desc: 'Sixteen bars, for 0 to 15 plus signs, the same on both sides, with two equal tallest bars at 7 and 8. The bars from 0 to 3 and from 12 to 15 are hatched. They are all very short.',
  }),

  // ---- lesson 5: the shape of the population decides which tests fit ----
  'sign-wilcoxon-shapes': () => {
    const s = sketch({
      figure: 'populationShapes',
      height: 290,
      id: 'sign-wilcoxon-shapes',
      title: 'Three shapes of population, each with its median and the test that suits it',
      desc: 'Three small curves side by side, each with a dashed line at its median. The first is skewed, with a long tail to the right, and is labelled sign test. The second is symmetric but not normal, with a flat top and steep sides, and is labelled signed-rank. The third is the normal curve, labelled t-test.',
    });
    const [panel, baseline, tall] = [240, 200, 140];
    SHAPES.forEach(({ name, test, height, from, to, median }, i) => {
      const place = (x) => i * panel + 14 + ((x - from) / (to - from)) * (panel - 28);
      const points = Array.from({ length: 101 }, (_, k) => { const x = from + ((to - from) * k) / 100; return `${place(x).toFixed(2)},${(baseline - tall * height(x)).toFixed(2)}`; });
      s.raw(`<polyline class="curve" fill="none" data-shape="${name}" points="${points.join(' ')}"/>`);
      s.line(place(from), baseline, place(to), baseline);
      s.line(place(median), baseline, place(median), 40, { look: 'guide', data: { median } });
      s.text(place(median), 30, 'median').text(i * panel + panel / 2, 236, name).text(i * panel + panel / 2, 272, test, { size: 'normal', tone: 'alt' });
    });
    return s.svg();
  },
};
