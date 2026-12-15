// Figures for the sign test and Wilcoxon signed-rank test topic page (src/pages/courses/further-statistics/sign-wilcoxon.html).
// The figure is drawn from the data printed on the page, so the picture cannot disagree with the working. Its
// description gives no sum of ranks and no decision.
import { rankLine } from '../figure-lib.mjs';

// Lesson 3: the lives of eight batteries, in hours, against a median of 50 hours in H0.
export const BATTERY_MEDIAN = 50;
export const BATTERY_HOURS = [57.3, 46.1, 61.2, 53.4, 44.8, 58.6, 51.9, 64.0];

/** Ranks of the sizes of the differences from the median (no two sizes are equal in these data). */
const ranksOfSizes = (differences) => differences.map((d) => differences.filter((e) => Math.abs(e) < Math.abs(d)).length + 1);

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
};
