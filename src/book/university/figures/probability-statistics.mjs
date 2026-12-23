// Pictures for Probability and statistics (src/pages/university/probability-statistics.html), used as {fig:probability-statistics-...}.
import { frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';

const FRIENDS = ['Amy', 'Ben', 'Cal'];
const WAYS = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'];

/** The six ways to give three coats to three friends: a row for each friend, a column for each way. */
function coats() {
  const columnX = (index) => 128 + index * 70;
  const rowY = (index) => 84 + index * 58;
  const headings = text(48, 40, 'Way') + WAYS.map((_, index) => text(columnX(index), 40, String(index + 1))).join('');
  const rows = FRIENDS.map((friend, row) => text(48, rowY(row) + 8, friend)
    + WAYS.map((way, index) => rect(columnX(index) - 24, rowY(row) - 24, 48, 48) + text(columnX(index), rowY(row) + 8, way[row], { cls: 'big' })).join('')).join('');
  const description = `A table with a row for each friend and a column for each of the six ways. ${WAYS.map((way, index) => `Way ${index + 1}: ${FRIENDS.map((friend, row) => `${friend} takes coat ${way[row]}`).join(', ')}.`).join(' ')}`;
  const picture = frame('probability-statistics-coats', 'Six ways to give out three coats', description, headings + seg(14, 54, 506, 54, 'guide') + rows, { height: 240 });
  return `<figure class="figure-lg">${picture}<figcaption>Coat a is Amy&rsquo;s, coat b is Ben&rsquo;s and coat c is Cal&rsquo;s.</figcaption></figure>`;
}

export const FIGURES = { 'probability-statistics-coats': coats };
