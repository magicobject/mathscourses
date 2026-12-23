// Pictures for Analysis (src/pages/university/analysis.html), used on the page as {fig:analysis-...}.
import { TINT, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';

const BOOK_LENGTH = 180;
const BOOK_HEIGHT = 46;
const TABLE_EDGE = 262;
const TABLE_TOP = 226;

/** Three equal books on a table, each pushed out as far as it will go: 1/2, 1/4 and 1/6 of a length, from the top. */
function books() {
  const stepsFromBottom = [1 / 6, 1 / 4, 1 / 2];
  let overhang = 0;
  const pile = stepsFromBottom.map((step, level) => {
    const edgeBelow = TABLE_EDGE + overhang * BOOK_LENGTH;
    overhang += step;
    const rightEnd = TABLE_EDGE + overhang * BOOK_LENGTH;
    const y = TABLE_TOP - (level + 1) * BOOK_HEIGHT;
    const name = ['1/6', '1/4', '1/2'][level];
    return rect(rightEnd - BOOK_LENGTH, y, BOOK_LENGTH, BOOK_HEIGHT, { fill: TINT })
      + seg(edgeBelow, y + BOOK_HEIGHT / 2, rightEnd, y + BOOK_HEIGHT / 2, 'curve')
      + text(rightEnd + 14, y + BOOK_HEIGHT / 2 + 8, name, { anchor: 'start' });
  }).join('');
  const table = rect(20, TABLE_TOP, TABLE_EDGE - 20, 34, { rx: 0 }) + text(130, TABLE_TOP + 66, 'table');
  const edge = seg(TABLE_EDGE, 60, TABLE_EDGE, TABLE_TOP + 60, 'guide') + text(TABLE_EDGE, 44, 'edge of the table', { cls: 'small' });
  const description = 'Three equal books in a pile at the edge of a table, seen from the side. The bottom book sticks out past the table by one sixth of its length, the middle book sticks out past the bottom one by a quarter, and the top book sticks out past the middle one by a half.';
  return `<figure class="figure-lg">${frame('analysis-books', 'Three books leaning out over the edge of a table', description, table + pile + edge, { height: 310 })}<figcaption>Each thick line is how far a book sticks out past what is under it, as a fraction of a book&rsquo;s length.</figcaption></figure>`;
}

export const FIGURES = { 'analysis-books': books };
