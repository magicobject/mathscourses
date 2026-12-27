// Pictures for Why study maths? (src/pages/university/why-study-maths.html), used on the page as {fig:why-study-maths-...}.
import { frame, seg, text } from '../../alevel/term-figures/draw.mjs';

/** The first `count` terms of 1 - 1/2 + 1/3 - 1/4 + ... */
export const firstOrderTerms = (count) => Array.from({ length: count }, (_, index) => (index % 2 === 0 ? 1 : -1) / (index + 1));

/** The first `count` terms of the same numbers taken as two added, then one subtracted: 1 + 1/3 - 1/2 + 1/5 + 1/7 - 1/4 + ... */
export function newOrderTerms(count) {
  return Array.from({ length: count }, (_, index) => {
    const group = Math.floor(index / 3) + 1;
    return [1 / (4 * group - 3), 1 / (4 * group - 1), -1 / (2 * group)][index % 3];
  });
}

/** The total after one term, after two terms, and so on. */
export const runningTotals = (terms) => terms.reduce((totals, term) => [...totals, (totals.at(-1) ?? 0) + term], []);

const TERM_COUNT = 60;
const PLOT_LEFT = 58;
const PLOT_RIGHT = 328;
const PLOT_TOP = 30;
const PLOT_BOTTOM = 344;
const LOWEST_TOTAL = 0.4;
const HIGHEST_TOTAL = 1.5;

const xOf = (termCount) => PLOT_LEFT + (termCount / TERM_COUNT) * (PLOT_RIGHT - PLOT_LEFT);
const yOf = (total) => PLOT_BOTTOM - ((total - LOWEST_TOTAL) / (HIGHEST_TOTAL - LOWEST_TOTAL)) * (PLOT_BOTTOM - PLOT_TOP);
const pathOfTotals = (totals, cls, width) => `<polyline class="${cls}" style="stroke-width:${width};fill:none" points="${totals.map((total, index) => `${xOf(index + 1).toFixed(1)},${yOf(total).toFixed(1)}`).join(' ')}"/>`;

function totalsGraph() {
  const levels = [{ total: Math.log(2), name: '0.693' }, { total: 1.5 * Math.log(2), name: '1.040' }];
  const axes = seg(PLOT_LEFT, PLOT_TOP - 8, PLOT_LEFT, PLOT_BOTTOM, 'axis') + seg(PLOT_LEFT, PLOT_BOTTOM, PLOT_RIGHT + 8, PLOT_BOTTOM, 'axis')
    + [0.5, 1, 1.5].map((total) => seg(PLOT_LEFT - 6, yOf(total), PLOT_LEFT + 6, yOf(total), 'tick') + text(PLOT_LEFT - 10, yOf(total) + 8, String(total), { anchor: 'end' })).join('')
    + [20, 40, 60].map((termCount) => seg(xOf(termCount), PLOT_BOTTOM - 6, xOf(termCount), PLOT_BOTTOM + 6, 'tick') + text(xOf(termCount), PLOT_BOTTOM + 34, String(termCount))).join('')
    + text((PLOT_LEFT + PLOT_RIGHT) / 2, PLOT_BOTTOM + 72, 'number of terms');
  const levelLines = levels.map(({ total, name }) => seg(PLOT_LEFT, yOf(total), PLOT_RIGHT, yOf(total), 'guide') + text(PLOT_RIGHT + 10, yOf(total) + 8, name, { anchor: 'start' })).join('');
  const curves = pathOfTotals(runningTotals(newOrderTerms(TERM_COUNT)), 'curve', 3.6) + pathOfTotals(runningTotals(firstOrderTerms(TERM_COUNT)), 'tangent', 2.2);
  const names = text(xOf(40), yOf(1.2), 'new order', { cls: 'alt' }) + text(xOf(40), yOf(0.54), 'first order', { cls: 'tangent-t' });
  const description = `A graph of the running total against the number of terms, up to ${TERM_COUNT} terms. Both lines start at 1, meet again after three terms, and zigzag less and less. The lower line, which is thinner, for the first order, settles towards a level line at 0.693. The upper line, for the new order, settles towards a level line at 1.040.`;
  const picture = frame('why-study-maths-totals', 'The running totals of the same numbers in two orders', description, axes + levelLines + curves + names, { width: 420, height: 430 })
    .replace('<svg ', '<svg style="max-width:560px" ');
  return `<figure class="figure-lg">${picture}<figcaption>The same numbers, added in two orders. The two totals settle at different heights.</figcaption></figure>`;
}

export const FIGURES = { 'why-study-maths-totals': totalsGraph };
