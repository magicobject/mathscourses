// Pictures for Analysis (src/pages/university/analysis.html), used on the page as {fig:analysis-...}.
import { TINT, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';
import { sequenceFigure } from '../figure-parts/sequence-dots.mjs';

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
  const description = 'Three equal books in a pile at the edge of a table, seen from the side. The bottom one sticks out past the table by one sixth of its length, the middle one sticks out past the bottom one by a quarter, and the top one sticks out past the middle one by a half.';
  return `<figure class="figure-lg">${frame('analysis-books', 'Three books leaning out over the edge of a table', description, table + pile + edge, { height: 310 })}<figcaption>Each thick line is how far a book sticks out past what is under it, as a fraction of a book&rsquo;s length.</figcaption></figure>`;
}

/** A sequence that closes in on 1 from both sides, on one scale in both pictures of the game. */
const TWO_SIDED = { term: (n) => 1 + ((-1) ** n) / n, count: 12, yMin: -0.15, yMax: 1.8, yTicks: [0, 0.5, 1.5], nTicks: [1, 4, 8, 12], levels: [{ value: 1, label: 'L' }] };

const wideGap = () => sequenceFigure({
  ...TWO_SIDED,
  id: 'analysis-wide-gap',
  title: 'A wide gap round the limit, and the place N = 1',
  description: 'Twelve terms of a sequence as dots against n. Each term is 1 plus a fraction, and the fraction is minus 1 to the power n, over n. They jump from one side of the level line L = 1 to the other, coming closer each time. A shaded band reaches 0.7 above and below L, and an upright line marks N = 1. The first dot, at N, is hollow and outside the band. Every dot after N is large and solid, and lies inside the band.',
  caption: 'Here {m:u_n=1+frac((-1)^n,n)} and {m:L=1}. Your opponent names the gap {m:epsilon=0.7}. You answer {m:N=1}: every term after the first is inside the band.',
  band: { centre: 1, halfWidth: 0.7 },
  lastPlaceBefore: 1,
});

const narrowGap = () => sequenceFigure({
  ...TWO_SIDED,
  id: 'analysis-narrow-gap',
  title: 'A narrower gap round the limit, and the place N = 3',
  description: 'The same dots on the same scale. The shaded band now reaches only 0.3 above and below L = 1, and the upright line has moved right to N = 3. The three dots up to N are hollow and outside the band. Every dot after N is large and solid, and lies inside the band.',
  caption: 'Now the gap is {m:epsilon=0.3}. {m:N=1} no longer wins, so you go further along: with {m:N=3}, every later term is inside again.',
  band: { centre: 1, halfWidth: 0.3 },
  lastPlaceBefore: 3,
});

export const FIGURES = { 'analysis-books': books, 'analysis-wide-gap': wideGap, 'analysis-narrow-gap': narrowGap };
