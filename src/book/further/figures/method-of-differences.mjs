// Figures for the Further Pure "Method of differences" page (src/pages/courses/further-pure/method-of-differences.html).
//
// The picture is drawn FROM the sum it shows: S_n = n / (n + 1) for n = 1 .. 8, the sum of the first n terms of 1 / (r(r+1)), and a
// dashed line at the sum to infinity, 1. It carries no question, so its description may give the numbers.
import { plane } from '../../alevel/figure-lib.mjs';

/** The sum of the first n terms of 1 / (r(r+1)). */
export const partialSum = (n) => n / (n + 1);

/** The numbers of terms the picture shows. */
export const TERMS_SHOWN = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);

export const SUM_TO_INFINITY = 1;

// ---- layout pictures of the pieces that cancel: one term to a row, equal pieces in one column ----

/** The rows of the gap-of-1 picture: term r has +1/r in column r and -1/(r+1) in column r+1. */
export const GAP_ONE = Object.freeze({ terms: 5, gap: 1 });
/** The gap-of-2 picture shows the first four terms and the last two. */
export const GAP_TWO = Object.freeze({ first: 4, gap: 2 });

const MINUS_SIGN = '\u2212';
const piece = (sign, bottom) => `${sign < 0 ? MINUS_SIGN : '+'}${bottom === '1' ? '1' : `1/${bottom}`}`;

/** Draws pieces at their places, the links between cancelling pairs (each with a stroke through it) and boxes round the survivors. */
function layout({ id, title, desc, width, height, pieces, links, dots = [] }) {
  const graph = plane({ width, height, grid: false, axes: false, ticks: false });
  for (const { words, x, y, kept } of pieces) {
    if (kept) {
      const boxWidth = 24 + 14 * words.length;
      graph.raw(`<rect class="kept" x="${x - boxWidth / 2}" y="${y - 31}" width="${boxWidth}" height="46" style="fill:none;stroke:var(--ink);stroke-width:2.5"/>`);
    }
    graph.note(x, y, words, { anchor: 'middle' });
  }
  for (const { x, from, to, open = false } of links) {
    // a link runs from just under the upper piece to just over the lower one; an open end goes on to a term not shown
    const top = from + (open === 'top' ? 0 : 18);
    const bottom = to - (open === 'bottom' ? 0 : 34);
    const middle = (top + bottom) / 2;
    graph.raw(`<line class="line cancel-link" x1="${x}" y1="${top}" x2="${x}" y2="${bottom}"/>`);
    graph.raw(`<line class="line cancel-stroke" x1="${x - 11}" y1="${middle + 7}" x2="${x + 11}" y2="${middle - 7}"/>`);
  }
  for (const { x, y } of dots) graph.note(x, y, '\u22ee', { anchor: 'middle' });
  return graph.svg({ id, title, desc });
}

export const FIGURES = {
  // ---- lesson 5: the partial sums settle on the sum to infinity ----
  'method-of-differences-partial-sums': () => {
    const graph = plane({ xmin: 0, xmax: 9, ymin: 0, ymax: 1.2, xstep: 1, ystep: 0.2, xlabel: 'n', ylabel: 'S_n', ytickFormat: (value) => String(Math.round(value * 10) / 10) });
    graph.hline(SUM_TO_INFINITY);
    graph.text(0.5, SUM_TO_INFINITY + 0.07, 'sum to infinity = 1', { anchor: 'start' });
    for (const n of TERMS_SHOWN) graph.point(n, partialSum(n));
    return graph.svg({
      id: 'method-of-differences-partial-sums',
      title: 'The sum of the first n terms of one over r times r plus one, plotted for n from 1 to 8, getting closer to a dashed line at 1',
      desc: 'A graph with n along the bottom, from 0 to 9, and S n up the side, from 0 to 1.2. A dashed horizontal line at 1 is labelled sum to infinity equals 1. Eight dots show S n for n from 1 to 8. They are at one half, two thirds, three quarters, four fifths, five sixths, six sevenths, seven eighths and eight ninths. Each dot is higher than the one before, and each is closer to the dashed line, but none reaches it.',
    });
  },

  // ---- lesson 1: five brackets, gap of 1 ----
  'method-of-differences-pairs': () => {
    const column = (value) => 45 + 90 * (value - 1);
    const row = (r) => 50 + 80 * (r - 1);
    const pieces = [];
    const links = [];
    for (let r = 1; r <= GAP_ONE.terms; r += 1) {
      pieces.push({ words: piece(1, String(r)), x: column(r), y: row(r), kept: r === 1 });
      pieces.push({ words: piece(-1, String(r + GAP_ONE.gap)), x: column(r + GAP_ONE.gap), y: row(r), kept: r === GAP_ONE.terms });
      if (r < GAP_ONE.terms) links.push({ x: column(r + 1), from: row(r), to: row(r + 1) });
    }
    return layout({
      id: 'method-of-differences-pairs', width: 540, height: row(GAP_ONE.terms) + 40, pieces, links,
      title: 'The five terms of the sum of 1 over r minus 1 over r plus 1, one to a row, with the pieces that cancel joined',
      desc: 'Five rows, one for each term from r equals 1 to r equals 5, shifted so that equal pieces are in the same column. Row by row: 1 and minus a half; a half and minus a third; a third and minus a quarter; a quarter and minus a fifth; a fifth and minus a sixth. Each negative piece is joined to the equal positive piece in the row below by a line with a stroke through it. Only the first piece, 1, and the last, minus a sixth, have no partner, and each has a box round it.',
    });
  },

  // ---- lesson 2: a gap of 2 ----
  'method-of-differences-gap-two': () => {
    const column = (value) => 45 + 90 * (value - 1);
    const row = (r) => 50 + 80 * (r - 1);
    const pieces = [];
    const links = [];
    const { first, gap } = GAP_TWO;
    for (let r = 1; r <= first; r += 1) {
      pieces.push({ words: piece(1, String(r)), x: column(r), y: row(r), kept: r <= gap });
      pieces.push({ words: piece(-1, String(r + gap)), x: column(r + gap), y: row(r) });
      // the partner of this negative piece is the positive piece of the term two rows down
      if (r + gap <= first) links.push({ x: column(r + gap), from: row(r), to: row(r + gap) });
      else links.push({ x: column(r + gap), from: row(r), to: row(r) + 64, open: 'bottom' });
    }
    // the last two terms have columns of their own, under a row of dots
    const lastColumn = [75, 205, 335, 465];
    const lastRow = [row(first) + 195, row(first) + 275];
    pieces.push({ words: piece(1, '(n\u22121)'), x: lastColumn[0], y: lastRow[0] });
    pieces.push({ words: piece(-1, '(n+1)'), x: lastColumn[2], y: lastRow[0], kept: true });
    pieces.push({ words: piece(1, 'n'), x: lastColumn[1], y: lastRow[1] });
    pieces.push({ words: piece(-1, '(n+2)'), x: lastColumn[3], y: lastRow[1], kept: true });
    links.push({ x: lastColumn[0], from: lastRow[0] - 90, to: lastRow[0], open: 'top' });
    links.push({ x: lastColumn[1], from: lastRow[1] - 90, to: lastRow[1], open: 'top' });
    return layout({
      id: 'method-of-differences-gap-two', width: 540, height: lastRow[1] + 40, pieces, links, dots: [{ x: 270, y: row(first) + 85 }],
      title: 'The first four and last two terms of the sum of 1 over r minus 1 over r plus 2, with the pieces that cancel joined',
      desc: 'One term to a row, with equal pieces in the same column. The first four rows are: 1 and minus a third; a half and minus a quarter; a third and minus a fifth; a quarter and minus a sixth. Then dots, and the last two rows: 1 over n minus 1 and minus 1 over n plus 1; 1 over n and minus 1 over n plus 2. A line with a stroke through it joins minus a third to the third two rows below, and minus a quarter to the quarter two rows below; other such lines lead to and from terms that are not shown. Four pieces have no partner and are boxed: 1, a half, minus 1 over n plus 1 and minus 1 over n plus 2.',
    });
  },
};
