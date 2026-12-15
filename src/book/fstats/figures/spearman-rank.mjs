// Figures for the Spearman's rank correlation coefficient topic page (src/pages/courses/further-statistics/spearman-rank.html).
// Each figure is drawn from the data printed on the page, so a picture cannot disagree with the working. No description
// gives an answer to a question.
import { scatter } from '../figure-lib.mjs';

const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);

// Lesson 2: two judges rank seven cakes, A to G.
export const JUDGE_ONE_RANKS = [1, 2, 3, 4, 5, 6, 7];
export const JUDGE_TWO_RANKS = [2, 1, 4, 3, 7, 5, 6];
// Lesson 5: a count of cells (in thousands) that doubles every hour.
export const CELL_HOURS = [0, 1, 2, 3, 4, 5];
export const CELL_COUNTS = CELL_HOURS.map((hour) => 3 * 2 ** hour);

export const FIGURES = {
  'spearman-rank-ranks': () => scatter({
    points: pairs(JUDGE_ONE_RANKS, JUDGE_TWO_RANKS),
    x: [0, 8, 1],
    y: [0, 8, 1],
    xlabel: 'Rank from judge 1',
    ylabel: 'Rank from judge 2',
    id: 'spearman-rank-ranks',
    title: 'The two judges\u2019 ranks of seven cakes, one point for each cake',
    desc: 'Seven points, one for each cake, at the rank judge 1 gave it across and the rank judge 2 gave it up. The points rise from bottom left to top right, and each is close to the diagonal where the two ranks would be equal.',
  }),

  'spearman-rank-curve': () => scatter({
    points: pairs(CELL_HOURS, CELL_COUNTS),
    x: [0, 5, 1],
    y: [0, 100, 20],
    xlabel: 'Time in hours, x',
    ylabel: 'Cells in thousands, y',
    id: 'spearman-rank-curve',
    title: 'A count of cells that doubles every hour, for six hours',
    desc: 'Six points at times 0 to 5 hours. Each point is higher than the one before, and the rises get bigger and bigger, so the points bend upwards along a curve instead of lying on a straight line.',
  }),
};
