// Figures for the Further Pure "Recurrence relations" page (src/pages/courses/further-pure/recurrence-relations.html).
//
// Lesson pictures with no question, so their descriptions may give the numbers. The first is drawn from the rule u(n+1) = 3u(n) - 4
// with u(1) = 5, whose fixed point is L = 2: the terms are found by running the rule, the gaps from L by subtraction, so the
// dots and the labels cannot disagree with the rule. test-unit/further-recurrence-relations.test.mjs checks the pictures.
// The other four are plots of the terms in the worked examples of lesson 2, each found by running its rule (LONG_RUN).
import { plane } from '../../alevel/figure-lib.mjs';

export const MULTIPLIER = 3;
export const CONSTANT = -4;
export const FIRST_TERM = 5;
export const FIXED_POINT = 2;
/** How many terms the picture shows. */
export const TERM_COUNT = 3;

/** The terms u_1 ... u_count of u_(n+1) = 3u_n - 4 starting at u_1 = 5. */
export const termsOfRule = (count) => {
  const terms = [FIRST_TERM];
  while (terms.length < count) terms.push(MULTIPLIER * terms[terms.length - 1] + CONSTANT);
  return terms;
};

/** The four worked examples of lesson 2, u_(n+1) = a u_n + b, with the heights each plot shows. Each picture has PLOTTED_TERMS terms. */
export const PLOTTED_TERMS = 6;
export const LONG_RUN = Object.freeze({
  above: { multiplier: 1 / 3, constant: 4, first: 18, top: 20, step: 5 },
  'both-sides': { multiplier: -1 / 2, constant: 12, first: 2, top: 12, step: 2 },
  away: { multiplier: 2, constant: -10, first: 11, top: 45, step: 10 },
  alternating: { multiplier: -1, constant: 6, first: 2, top: 5, step: 1 },
});
/** The first `count` terms of one of the four rules, and the fixed point L = b/(1 - a). */
export function longRun({ multiplier, constant, first }, count = PLOTTED_TERMS) {
  const terms = [first];
  while (terms.length < count) terms.push(multiplier * terms[terms.length - 1] + constant);
  return { terms, fixedPoint: constant / (1 - multiplier) };
}

/** The terms as separate dots against n, with a dashed line at the height of the fixed point L. */
function termPlot(name, { title, desc }) {
  const { top, step } = LONG_RUN[name];
  const { terms, fixedPoint } = longRun(LONG_RUN[name]);
  const graph = plane({ xmin: 0, xmax: PLOTTED_TERMS + 1.6, ymin: 0, ymax: top, ystep: step, xlabel: 'n', ylabel: 'u_n', width: 600, height: 400 });
  graph.hline(fixedPoint, { cls: 'curve-b' });
  terms.forEach((term, index) => graph.point(index + 1, term));
  graph.text(PLOTTED_TERMS + 1.5, fixedPoint, `L = ${Math.round(fixedPoint)}`, { anchor: 'end', dy: -14 });
  return graph.svg({ id: `recurrence-relations-${name}`, title, desc: `Axes n across and u n up. The terms are separate dots at n = 1 to ${PLOTTED_TERMS}. ${desc}` });
}

export const FIGURES = {
  // ---- lesson 2: what happens in the long run ----
  'recurrence-relations-above': () => termPlot('above', {
    title: 'The terms 18, 10, 7 and a third and so on, coming down towards the line at height 6',
    desc: 'A dashed line is drawn across at height 6, labelled L = 6. The first dot is at height 18 and the second at 10. Each dot is lower than the one before and every dot is above the line. The gap from the line is a third of the gap before it, so the last dots almost touch the line.',
  }),
  'recurrence-relations-both-sides': () => termPlot('both-sides', {
    title: 'The terms 2, 11, 6.5, 8.75 and so on, first below and then above the line at height 8, closer each time',
    desc: 'A dashed line is drawn across at height 8, labelled L = 8. The dots are at heights 2, 11, 6.5, 8.75 and so on. They are below the line and above it in turn, and the gap from the line is half the gap before it.',
  }),
  'recurrence-relations-away': () => termPlot('away', {
    title: 'The terms 11, 12, 14, 18, 26 and 42, moving away from the line at height 10',
    desc: 'A dashed line is drawn across at height 10, labelled L = 10. The dots are at heights 11, 12, 14, 18, 26 and 42. All are above the line, and the gap from the line is twice the gap before it.',
  }),
  'recurrence-relations-alternating': () => termPlot('alternating', {
    title: 'The terms 2, 4, 2, 4, 2, 4, below and above the line at height 3 in turn',
    desc: 'A dashed line is drawn across at height 3, labelled L = 3. The dots are at heights 2 and 4 in turn. They are always 1 away from the line and never on it.',
  }),
  // ---- lesson 1: the gaps are multiplied by a ----
  'recurrence-relations-gap-jumps': () => {
    const terms = termsOfRule(TERM_COUNT);
    const graph = plane({ xmin: 0, xmax: 40, ymin: -1, ymax: 7.6, grid: false, ticks: false, axes: false, width: 480, height: 310, left: 24, right: 24, top: 16, bottom: 16 });
    graph.line(0, 0, 40, 0, { cls: 'axis' });
    graph.point(FIXED_POINT, 0, { label: 'L = 2', dx: 0, dy: 34, anchor: 'middle', open: true });
    // The first term is the top bar and the last is the lowest, so that no dashed guide runs through a label: a guide stops at its
    // own bar, and every label sits to the right of its dot or above its bar, clear of the guides to its left.
    const heightOf = (index) => 2 * (TERM_COUNT - index);
    terms.forEach((term, index) => {
      const height = heightOf(index);
      graph.line(FIXED_POINT, height, term, height, { cls: 'curve' });
      graph.line(term, 0, term, height, { cls: 'guide' });
      graph.point(term, 0);
      graph.point(term, height, { label: `u_${index + 1} = ${term}`, dx: 12, dy: 6 });
      const guideToTheLeft = index === 0 ? FIXED_POINT : terms[index - 1];
      graph.text(guideToTheLeft + 1, height + 0.6, `gap ${term - FIXED_POINT}`, { anchor: 'start' });
    });
    graph.line(FIXED_POINT, 0, FIXED_POINT, heightOf(0), { cls: 'guide' });
    return graph.svg({
      id: 'recurrence-relations-gap-jumps',
      title: 'A number line with the number 2 marked and the terms 5, 11 and 29 of a sequence, each three times as far from 2 as the one before',
      desc: 'A number line from 0 to 40. A hollow dot marks the number L equal to 2. Three filled dots on the line mark the terms 5, 11 and 29. Above them three horizontal bars run from L to the points above each term, with the bar to 5 at the top and the bar to 29 the lowest, and each ends in a dot labelled u 1 equal to 5, u 2 equal to 11 and u 3 equal to 29. The bar to 5 is labelled gap 3, the bar to 11 is labelled gap 9 and the bar to 29 is labelled gap 27. Each gap is 3 times the one before, so the terms move away from L faster and faster.',
    });
  },
};
