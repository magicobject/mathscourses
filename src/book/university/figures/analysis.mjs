// Pictures for Analysis (src/pages/university/analysis.html), used on the page as {fig:analysis-...}.
import { TINT, arrow, dot, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';
import { sequenceFigure } from '../figure-parts/sequence-dots.mjs';

const BOOK_LENGTH = 184;
const BOOK_HEIGHT = 46;
const TABLE_EDGE = 170;
const PILE_WIDTH = 420;

/** How far each book sticks out past what is under it, as a fraction of a book, from the bottom of the pile upwards. */
export const overhangSteps = (bookCount) => Array.from({ length: bookCount }, (_, level) => 1 / (2 * (bookCount - level)));

/** Where each book of the pile lies, from the bottom upwards, in book lengths to the right of the edge of the table. */
export function pileOfBooks(bookCount) {
  let edgeBelow = 0;
  return overhangSteps(bookCount).map((step) => {
    const rightEnd = edgeBelow + step;
    const book = { edgeBelow, rightEnd, leftEnd: rightEnd - 1, centre: rightEnd - 0.5, step };
    edgeBelow = rightEnd;
    return book;
  });
}

const xOfLength = (lengths) => TABLE_EDGE + lengths * BOOK_LENGTH;
const tableTopFor = (bookCount) => 70 + bookCount * BOOK_HEIGHT;
const topOfLevel = (bookCount, level) => tableTopFor(bookCount) - (level + 1) * BOOK_HEIGHT;

/** The table and the dashed upright at its edge. */
function tableAndEdge(bookCount) {
  const tableTop = tableTopFor(bookCount);
  return rect(12, tableTop, TABLE_EDGE - 12, 34, { rx: 0 }) + text(84, tableTop + 66, 'table')
    + seg(TABLE_EDGE, 46, TABLE_EDGE, tableTop + 60, 'guide') + text(TABLE_EDGE, 34, 'edge of the table');
}

/** The books, each with a thick line along what sticks out past the thing under it, labelled 1/2, 1/4 and so on. */
const pileWithSteps = (bookCount) => pileOfBooks(bookCount).map(({ edgeBelow, rightEnd, leftEnd }, level) => {
  const y = topOfLevel(bookCount, level);
  return rect(xOfLength(leftEnd), y, BOOK_LENGTH, BOOK_HEIGHT, { fill: TINT })
    + seg(xOfLength(edgeBelow), y + BOOK_HEIGHT / 2, xOfLength(rightEnd), y + BOOK_HEIGHT / 2, 'curve')
    + text(xOfLength(rightEnd) + 12, y + BOOK_HEIGHT / 2 + 9, `1/${2 * (bookCount - level)}`, { anchor: 'start' });
}).join('');

const pileFigure = (id, title, description, caption, body, bookCount) => {
  const picture = frame(id, title, description, body, { width: PILE_WIDTH, height: tableTopFor(bookCount) + 84 })
    .replace('<svg ', '<svg style="max-width:560px" ');
  return `<figure class="figure-lg">${picture}<figcaption>${caption}</figcaption></figure>`;
};

const threeBooks = () => pileFigure('analysis-books', 'Three books leaning out over the edge of a table',
  'Three equal books in a pile at the edge of a table, seen from the side. The bottom one sticks out past the table by one sixth of its length, the middle one sticks out past the bottom one by a quarter, and the top one sticks out past the middle one by a half.',
  'Each thick line is how far a book sticks out past what is under it, as a fraction of a book&rsquo;s length.',
  tableAndEdge(3) + pileWithSteps(3), 3);

const fourBooks = () => {
  const topLeftEnd = xOfLength(pileOfBooks(4).at(-1).leftEnd);
  const gapY = topOfLevel(4, 3) + BOOK_HEIGHT / 2;
  const gapPointer = text(62, gapY - 2, 'clear') + text(62, gapY + 28, 'air')
    + arrow(100, gapY, (TABLE_EDGE + topLeftEnd) / 2, gapY, { width: 3 });
  return pileFigure('analysis-four-books', 'Four books, with the top one past the edge of the table',
    'The same kind of pile with four books. From the bottom, they stick out by one eighth, one sixth, a quarter and a half of a length. The left end of the top one is just to the right of the dashed upright at the edge of the table, so no part of it is over the table.',
    'Four books. The whole of the top one is to the right of the dashed line. The gap is thin: one twenty-fourth of a book.',
    tableAndEdge(4) + pileWithSteps(4) + gapPointer, 4);
};

const twoBooks = () => {
  const pile = pileOfBooks(2);
  const pileCentre = (pile[0].centre + pile[1].centre) / 2;
  const jointY = topOfLevel(2, 0);
  const books = pile.map(({ leftEnd, centre }, level) => {
    const y = topOfLevel(2, level);
    return rect(xOfLength(leftEnd), y, BOOK_LENGTH, BOOK_HEIGHT, { fill: TINT }) + dot(xOfLength(centre), y + BOOK_HEIGHT / 2, 7, 'pt-open');
  }).join('');
  return pileFigure('analysis-two-books', 'The centre of mass of a pile of two books',
    'Two books at the edge of a table. A small hollow dot marks the centre of each book. A large solid dot, halfway between the two centres across the page, marks the centre of mass of the pile. It is exactly on the dashed upright at the edge of the table.',
    'Hollow dots: the centre of each book. Solid dot: the centre of mass of the pair, exactly over the edge below.',
    tableAndEdge(2) + books + dot(xOfLength(pileCentre), jointY, 11), 2);
};

/** The pieces of a length of 1 cut off by the first `termCount` terms of 1/2 + 1/4 + 1/8 + ... */
export const halvingPieces = (termCount) => Array.from({ length: termCount }, (_, index) => ({ from: 1 - 1 / 2 ** index, to: 1 - 1 / 2 ** (index + 1), size: 1 / 2 ** (index + 1) }));

/** Keeps a picture inside a numbered step wide enough on a phone: it starts at the edge of the list, not after the number. */
const inStep = (svg, caption) => `<figure class="figure-lg uni-in-step">${svg.replace('<svg ', '<svg style="max-width:480px" ')}<figcaption>${caption}</figcaption></figure>`;

const STEP_WIDTH = 370;

const halving = () => {
  const [left, right, barTop, barHeight] = [20, 340, 82, 60];
  const xAt = (length) => left + length * (right - left);
  const pieces = halvingPieces(4);
  const bar = rect(left, barTop, right - left, barHeight, { rx: 0, fill: 'var(--white)' })
    + pieces.map(({ from, to }) => rect(xAt(from), barTop, xAt(to) - xAt(from), barHeight, { rx: 0, fill: TINT })).join('');
  const middleOf = ({ from, to }) => xAt((from + to) / 2);
  const inside = pieces.slice(0, 2).map((piece) => text(middleOf(piece), barTop + barHeight / 2 + 9, `1/${1 / piece.size}`)).join('');
  const [eighth, sixteenth] = pieces.slice(2);
  const below = seg(middleOf(eighth), barTop + barHeight - 8, 262, barTop + barHeight + 22, 'guide') + text(258, barTop + barHeight + 48, '1/8')
    + seg(middleOf(sixteenth), barTop + barHeight - 8, 336, barTop + barHeight + 22, 'guide') + text(336, barTop + barHeight + 48, '1/16');
  const gapStart = xAt(sixteenth.to);
  const bracket = seg(gapStart, barTop - 14, right, barTop - 14) + seg(gapStart, barTop - 22, gapStart, barTop - 6) + seg(right, barTop - 22, right, barTop - 6)
    + text(right + 8, barTop - 36, 'left: 1/2^n', { anchor: 'end' });
  const ends = text(left, barTop + barHeight + 34, '0') + seg(right, barTop + barHeight, right, barTop + barHeight + 8, 'tick') + text(right + 18, barTop + barHeight / 2 + 9, '1');
  const picture = frame('analysis-halving', 'A length of 1 filled by a half, a quarter, an eighth and a sixteenth',
    'A bar of length 1, from 0 to 1. Its first half is shaded and marked 1/2, then half of what remains, marked 1/4, then 1/8, then 1/16. A short unshaded piece is left at the end, as long as the last piece shaded. A bracket over it is marked: left, 1 over 2 to the power n.',
    bar + inside + below + bracket + ends, { width: STEP_WIDTH, height: 200 });
  return inStep(picture, 'Each piece is half of what was left. Here {m:n=4}, so {m:frac(1,16)} of the length is still to go.');
};

/** The bundles of the harmonic series drawn on the page, each as the numbers under its fractions 1/n. */
export const BUNDLES = [[3, 4], [5, 6, 7, 8], [9, 10, 11, 12, 13, 14, 15, 16]];

const BUNDLES_WIDTH = 410;
const bundles = () => {
  const [baseline, unit, columnWidth] = [236, 300, 46];
  const column = (x, heights, fill) => {
    let top = baseline;
    return heights.map((height) => {
      top -= height * unit;
      return rect(x, top, columnWidth, height * unit, { rx: 0, fill });
    }).join('');
  };
  const groups = BUNDLES.map((denominators, index) => {
    const centre = [66, 196, 326][index];
    const equalPart = 1 / denominators.at(-1);
    const [first, last] = [denominators[0], denominators.at(-1)];
    return column(centre - columnWidth - 3, denominators.map((n) => 1 / n), TINT)
      + column(centre + 3, denominators.map(() => equalPart), 'var(--white)')
      + text(centre, baseline + 34, `1/${first}${denominators.length > 2 ? ' to ' : ', '}1/${last}`);
  }).join('');
  const halfY = baseline - unit / 2;
  const key = rect(20, 296, 28, 24, { rx: 0, fill: TINT }) + text(60, 317, 'the terms, stacked', { anchor: 'start' })
    + rect(20, 332, 28, 24, { rx: 0, fill: 'var(--white)' }) + text(60, 353, 'equal parts', { anchor: 'start' })
    + seg(16, 380, 52, 380, 'curve-b') + text(60, 389, 'height 1/2', { anchor: 'start' });
  const picture = frame('analysis-bundles', 'Each bundle of terms stacked beside equal parts that make a half',
    'Three pairs of upright stacks on one scale, with a dashed level line at height one half. In each pair, the left stack is the terms of a bundle piled up: 1/3 and 1/4, then 1/5 to 1/8, then 1/9 to 1/16. The right stack is equal parts: two quarters, four eighths, eight sixteenths. Each right stack reaches exactly the dashed line, and each left stack rises above it.',
    groups + seg(8, halfY, BUNDLES_WIDTH - 8, halfY, 'curve-b') + key, { width: BUNDLES_WIDTH, height: 404 });
  return inStep(picture, 'The equal parts are two quarters, four eighths and eight sixteenths: exactly a half each time. Every bundle is taller, so every bundle adds more than a half.');
};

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

/** The total after each of the first termCount terms. */
export function runningTotals(termOf, termCount) {
  let total = 0;
  return Array.from({ length: termCount }, (_, index) => { total += termOf(index + 1); return total; });
}
export const harmonicTerm = (n) => 1 / n;
export const halvingTerm = (n) => 1 / 2 ** (n - 1);
const TOTALS_DRAWN = 100;

const twoTotals = () => {
  const [left, right, top, bottom, highest] = [44, 372, 24, 330, 6];
  const xAt = (n) => left + (n / TOTALS_DRAWN) * (right - left);
  const yAt = (total) => bottom - (total / highest) * (bottom - top);
  const totalsLine = (termOf) => '<polyline class="curve" style="fill:none" points="' + runningTotals(termOf, TOTALS_DRAWN).map((total, index) => xAt(index + 1).toFixed(1) + ',' + yAt(total).toFixed(1)).join(' ') + '"/>';
  const axes = seg(left, top - 8, left, bottom, 'axis') + seg(left, bottom, right + 8, bottom, 'axis')
    + [0, 2, 4, 6].map((total) => seg(left - 6, yAt(total), left + 6, yAt(total), 'tick') + text(left - 12, yAt(total) + 8, String(total), { anchor: 'end' })).join('')
    + [20, 40, 60, 80, 100].map((n) => seg(xAt(n), bottom - 6, xAt(n), bottom + 6, 'tick') + text(xAt(n), bottom + 34, String(n))).join('')
    + text((left + right) / 2, bottom + 68, 'number of terms');
  const picture = frame('analysis-two-totals', 'The running totals of two sums, up to 100 terms',
    'A graph of the total so far against the number of terms, from 1 to 100, with the totals of each sum joined up. The totals of 1 + 1/2 + 1/4 + 1/8 and so on rise at once almost to a dashed level line at 2 and stay just under it. The totals of 1 + 1/2 + 1/3 + 1/4 and so on cross that line at the fourth term and keep rising, more and more slowly, to a little over 5 at 100 terms.',
    axes + totalsLine(halvingTerm) + totalsLine(harmonicTerm) + seg(left, yAt(2), right + 44, yAt(2), 'guide')
      + text(xAt(64), yAt(3.55), '1 + 1/2 + 1/3 + \u2026') + text(xAt(64), yAt(2) + 36, '1 + 1/2 + 1/4 + \u2026'),
    { width: PILE_WIDTH, height: 410 }).replace('<svg ', '<svg style="max-width:560px" ');
  return '<figure class="figure-lg">' + picture + '<figcaption>The total so far, up to 100 terms. The lower sum never passes 2. Does the upper one stop somewhere too? The picture cannot settle it, because every picture has to end.</figcaption></figure>';
};

export const FIGURES = {
  'analysis-two-totals': twoTotals,
  'analysis-books': threeBooks, 'analysis-two-books': twoBooks, 'analysis-four-books': fourBooks,
  'analysis-halving': halving, 'analysis-bundles': bundles,
  'analysis-wide-gap': wideGap, 'analysis-narrow-gap': narrowGap,
};
