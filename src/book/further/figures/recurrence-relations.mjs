// Figure for the Further Pure "Recurrence relations" page (src/pages/courses/further-pure/recurrence-relations.html).
//
// A lesson picture with no question, so its description may give the numbers. It is drawn from the rule u(n+1) = 3u(n) - 4
// with u(1) = 5, whose fixed point is L = 2: the terms are found by running the rule, the gaps from L by subtraction, so the
// dots and the labels cannot disagree with the rule. test-unit/further-recurrence-relations.test.mjs checks the picture.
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

export const FIGURES = {
  'recurrence-relations-gap-jumps': () => {
    const terms = termsOfRule(TERM_COUNT);
    const graph = plane({ xmin: 0, xmax: 40, ymin: -1, ymax: 7, grid: false, ticks: false, axes: false, width: 480, height: 280, left: 24, right: 24, top: 16, bottom: 16 });
    graph.line(0, 0, 40, 0, { cls: 'axis' });
    graph.point(FIXED_POINT, 0, { label: 'L = 2', dx: 0, dy: 34, anchor: 'middle', open: true });
    terms.forEach((term, index) => {
      const height = 2 + index * 2;
      graph.line(FIXED_POINT, height, term, height, { cls: 'curve' });
      graph.line(term, 0, term, height, { cls: 'guide' });
      graph.point(term, 0);
      graph.point(term, height, { label: `u_${index + 1} = ${term}`, dx: 12, dy: 6 });
      graph.text(FIXED_POINT, height + 0.5, `gap ${term - FIXED_POINT}`, { anchor: 'start' });
    });
    graph.line(FIXED_POINT, 0, FIXED_POINT, 2 + (TERM_COUNT - 1) * 2, { cls: 'guide' });
    return graph.svg({
      id: 'recurrence-relations-gap-jumps',
      title: 'A number line with the number 2 marked and the terms 5, 11 and 29 of a sequence, each three times as far from 2 as the one before',
      desc: 'A number line from 0 to 40. A hollow dot marks the number L equal to 2. Three filled dots on the line mark the terms 5, 11 and 29. Above them three horizontal bars run from L to the points above each term, one above another, and each ends in a dot labelled u 1 equal to 5, u 2 equal to 11 and u 3 equal to 29. The bar to 5 is labelled gap 3, the bar to 11 is labelled gap 9 and the bar to 29 is labelled gap 27. Each gap is 3 times the one before, so the terms move away from L faster and faster.',
    });
  },
};
