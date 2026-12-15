// Figures for the Wilcoxon rank-sum test topic page (src/pages/courses/further-statistics/wilcoxon-rank-sum.html).
// The figure is drawn from the data printed on the page, so the picture cannot disagree with the working. Its
// description gives no sum of ranks and no decision.
import { rankLine } from '../figure-lib.mjs';

// Lesson 3: the masses, in grams, of conkers from two trees. Tree A gives the smaller sample.
export const CONKERS_TREE_A = [14.2, 15.5, 13.8, 16.1, 14.9];
export const CONKERS_TREE_B = [15.8, 17.1, 16.6, 15.2, 18.0, 16.9, 17.5];

/** Ranks of the values of both samples ranked together (no two values are equal in these data). */
const ranksAmong = (values, all) => values.map((v) => all.filter((x) => x < v).length + 1);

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
};
