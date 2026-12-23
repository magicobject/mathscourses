// Pictures for Foundations and proof (src/pages/university/foundations.html), used on the page as {fig:foundations-...}.
import { arrow, frame, text } from '../../alevel/term-figures/draw.mjs';

const COLUMNS = ['1', '2', '3', '4', '5'];

/** Each whole number above its double, with an arrow from one to the other; the row goes on for ever. */
function pairing() {
  const xOf = (index) => 44 + index * 86;
  const columns = COLUMNS.map((number, index) => text(xOf(index), 50, number, { cls: 'big' })
    + arrow(xOf(index), 66, xOf(index), 126, { colour: 'strand' })
    + text(xOf(index), 162, String(2 * Number(number)), { cls: 'big' })).join('');
  const goesOn = text(xOf(5), 50, '\u2026', { cls: 'big' }) + text(xOf(5), 162, '\u2026', { cls: 'big' });
  const description = 'Two rows. The top row is 1, 2, 3, 4, 5 and so on. An arrow goes down from each number to its double in the bottom row: 2, 4, 6, 8, 10 and so on.';
  return `<figure class="figure-lg">${frame('foundations-pairing', 'Each whole number paired with its double', description, columns + goesOn, { height: 190 })}<figcaption>Pair each whole number with its double.</figcaption></figure>`;
}

export const FIGURES = { 'foundations-pairing': pairing };
