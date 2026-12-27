// Figures for the Spearman's rank correlation coefficient topic page (src/pages/courses/further-statistics/spearman-rank.html).
// Each figure is drawn from the data printed on the page, so a picture cannot disagree with the working. No description
// gives an answer to a question.
import { scatter } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';

const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);

// Lesson 2: two judges rank seven cakes, A to G.
export const JUDGE_ONE_RANKS = [1, 2, 3, 4, 5, 6, 7];
export const JUDGE_TWO_RANKS = [2, 1, 4, 3, 7, 5, 6];
// Lesson 5: a count of cells (in thousands) that doubles every hour.
export const CELL_HOURS = [0, 1, 2, 3, 4, 5];
export const CELL_COUNTS = CELL_HOURS.map((hour) => 3 * 2 ** hour);

// Lesson 1: five runners' times in seconds. Lesson 3: five values, two of them equal.
export const RACE_TIMES = [61.2, 58.9, 64.0, 59.5, 62.8];
export const TIED_VALUES = [12, 15, 15, 18, 20];
/** The rank of each value from the smallest: the mean of the places that all the values equal to it fill. */
export const ranksOf = (values) => values.map((value) => {
  const below = values.filter((other) => other < value).length;
  const equal = values.filter((other) => other === value).length;
  return below + (equal + 1) / 2;
});

/** Values at their true places on one line, and under it their ranks at theirs, an arrow from each value to its rank. */
function valuesToRanks({ values, decimals, from, to, valuesName, ...meta }) {
  const ranks = ranksOf(values);
  const s = sketch({ figure: 'valuesToRanks', height: 330, data: { values: values.length }, ...meta });
  const [top, bottom] = [96, 226];
  const placeValue = (value) => 60 + ((value - from) / (to - from)) * 600;
  s.text(40, 26, valuesName, { size: 'normal', tone: 'alt', anchor: 'start' });
  s.line(40, top, 680, top);
  const placeRank = s.numberLine({ y: bottom, from: 0.5, to: values.length + 0.5, ticks: [...new Set([...values.map((_, i) => i + 1), ...ranks])], name: 'Rank' });
  const alreadyAt = new Map();
  values.forEach((value, i) => {
    const repeats = alreadyAt.get(value) ?? 0;
    alreadyAt.set(value, repeats + 1);
    const across = placeValue(value) + repeats * 20 - (values.filter((other) => other === value).length - 1) * 10;
    s.arrow(across, top + 10, placeRank(ranks[i]) + (across - placeValue(value)) / 2, bottom - 10, { data: { value, rank: ranks[i] } });
    s.marker(across, top, 'dot', { data: { x: value } });
    if (repeats === 0) s.text(placeValue(value), top - 20, value.toFixed(decimals));
  });
  return s.svg();
}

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

  // ---- lesson 1: uneven gaps between the times, even gaps between the ranks ----
  'spearman-rank-race': () => valuesToRanks({
    values: RACE_TIMES,
    decimals: 1,
    from: 58.5,
    to: 64.5,
    valuesName: 'Time (seconds)',
    id: 'spearman-rank-race',
    title: 'Five race times on one line, each joined to its rank on a line below',
    desc: 'The upper line has a dot for each time, between 58 and 64 seconds, with uneven gaps between them. An arrow runs from each dot to its rank on the lower line, 1, 2, 3, 4 and 5 in the same order, with equal gaps. No two arrows cross.',
  }),

  // ---- lesson 3: two equal values share the mean of the places they fill ----
  'spearman-rank-tied': () => valuesToRanks({
    values: TIED_VALUES,
    decimals: 0,
    from: 11,
    to: 21,
    valuesName: 'Value',
    id: 'spearman-rank-tied',
    title: 'Five values, two of them equal, each joined to its rank on a line below',
    desc: 'The upper line has dots at 12, 15, 15, 18 and 20, the two at 15 side by side. Arrows run to the lower line: 12 to rank 1, 18 to rank 4 and 20 to rank 5. Both 15s point to one place, halfway between 2 and 3.',
  }),

  // ---- lesson 5: the ranks of the points on the curve ----
  'spearman-rank-curve-ranks': () => scatter({
    points: pairs(ranksOf(CELL_HOURS), ranksOf(CELL_COUNTS)),
    x: [0, 7, 1],
    y: [0, 7, 1],
    xlabel: 'Rank of the time',
    ylabel: 'Rank of the count',
    id: 'spearman-rank-curve-ranks',
    title: 'The ranks of the same six points, one point for each hour',
    desc: 'Six points, from the lowest pair of ranks at bottom left to the highest at top right. Each is one step across and one step up from the one before, so they lie exactly on a straight diagonal line.',
  }),
};
