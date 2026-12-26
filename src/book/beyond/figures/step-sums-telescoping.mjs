// Figures for step-sums-telescoping: which pieces of a sum cancel, and which survive.
import { frame, rect, ring, seg, text } from '../../alevel/term-figures/draw.mjs';

const wrap = (body, caption) => `<figure class="figure-lg">${body}<figcaption>${caption}</figcaption></figure>`;

/** A fraction centred at (cx, cy), with an optional sign in front. `top` may be "" for a whole number. */
function piece(cx, cy, sign, top, bottom) {
  const half = Math.max(14, bottom.length * 7);
  // the sign stands clear of the fraction bar, and of a ring round the piece
  const signText = sign ? text(cx - Math.max(42, half + 18), cy + 8, sign) : '';
  if (!bottom) return signText + text(cx, cy + 9, top);
  return signText + text(cx, cy - 8, top, { cls: 'small' }) + seg(cx - half, cy, cx + half, cy, 'line') + text(cx, cy + 22, bottom, { cls: 'small' });
}
const strike = (cx, cy) => seg(cx - 24, cy + 20, cx + 24, cy - 20, 'tick');

function cancelInChain() {
  const column = (index) => 62 + index * 100;
  const rows = [0, 1, 2, 3].map((row) => 44 + row * 72);
  let body = '';
  rows.forEach((cy, row) => {
    body += piece(column(row), cy, row ? '+' : '', '1', row ? String(row + 1) : '');
    body += piece(column(row + 1), cy, '−', '1', String(row + 2));
  });
  for (let row = 0; row < 3; row += 1) {
    const x = column(row + 1);
    body += strike(x, rows[row]) + strike(x, rows[row + 1]) + seg(x + 26, rows[row] + 18, x + 26, rows[row + 1] - 18, 'curve-c');
  }
  body += ring(column(0), rows[0], 30, { cls: 'curve' }) + ring(column(4) - 16, rows[3], 46, { cls: 'curve' });
  return wrap(frame('fig-sums-chain', 'Four terms written one under another, each shifted one place to the right',
    'The terms 1 minus a half, a half minus a third, a third minus a quarter and a quarter minus a fifth. Each negative piece sits above the equal positive piece of the next term, and both are struck through. The first piece and the last are ringed.',
    body, { height: 320 }), 'Each pair in a column cancels. Only the ringed pieces are left.');
}

function gapsOnALine() {
  const X = (value) => 40 + value * 440;
  const y = 190;
  let body = seg(X(0) - 10, y, X(1) + 14, y, 'axis') + seg(X(0), y - 8, X(0), y + 8, 'tick') + text(X(0), y + 34, '0', { cls: 'small' });
  const points = [1 / 5, 1 / 4, 1 / 3, 1 / 2, 1];
  const names = ['1/5', '1/4', '1/3', '1/2', '1'];
  points.forEach((value, index) => {
    body += seg(X(value), y - 12, X(value), y + 12, 'line');
    body += text(X(value) + (index === 0 ? -8 : index === 1 ? 6 : 0), y + (index === 1 ? 62 : 34), names[index], { cls: 'small' });
  });
  const gaps = ['1/(4×5)', '1/(3×4)', '1/(2×3)', '1/(1×2)'];
  const heights = [34, 76, 118, 150];
  gaps.forEach((name, index) => {
    const middle = (X(points[index]) + X(points[index + 1])) / 2;
    const top = heights[index];
    // each name starts just right of its own dashed line, and lower names are further right, so no line crosses a name
    body += seg(middle, top - 8, middle, y - 6, 'guide') + text(middle + 6, top, name, { cls: 'small', anchor: 'start' });
  });
  return wrap(frame('fig-sums-gaps', 'A number line from 0 to 1 with marks at a fifth, a quarter, a third, a half and 1',
    'The four gaps between neighbouring marks are labelled with the four terms of the sum: 1 over 4 times 5, 1 over 3 times 4, 1 over 2 times 3 and 1 over 1 times 2. Together they run from a fifth to 1.',
    body, { height: 270 }), 'The terms are the gaps, so their sum is the distance from 1/5 to 1.');
}

function gapOfTwo() {
  const [left, right] = [150, 370];
  const rows = [
    ['1', '', '1', '3'], ['1', '2', '1', '4'], ['1', '3', '1', '5'], ['1', '4', '1', '6'],
    null,
    ['1', 'n − 2', '1', 'n'], ['1', 'n − 1', '1', 'n + 1'], ['1', 'n', '1', 'n + 2'],
  ];
  const Y = (index) => 36 + index * 66;
  let body = '';
  rows.forEach((row, index) => {
    if (!row) { body += text(left, Y(index) + 8, '⋮', { cls: 'big' }) + text(right, Y(index) + 8, '⋮', { cls: 'big' }); return; }
    const [leftTop, leftBottom, rightTop, rightBottom] = row;
    body += piece(left, Y(index), index ? '+' : '', leftTop, leftBottom) + piece(right, Y(index), '−', rightTop, rightBottom);
  });
  const join = (fromRow, toRow) => seg(right - 48, Y(fromRow) + 10, left + 36, Y(toRow) - 8, 'curve-c');
  body += join(0, 2) + join(1, 3) + join(5, 7);
  // Pieces whose partner is among the terms not written: a short stub towards the dots.
  const stub = (x, y, dx, dy) => seg(x, y, x + dx, y + dy, 'curve-c');
  body += stub(right - 48, Y(2) + 10, -50, 30) + stub(right - 48, Y(3) + 10, -50, 30) + stub(left + 36, Y(5) - 8, 50, -30) + stub(left + 36, Y(6) - 8, 50, -30);
  body += ring(left, Y(0), 29, { cls: 'curve' }) + ring(left, Y(1), 31, { cls: 'curve' });
  // the wider pieces are ringed with a rounded box, sign included
  body += [6, 7].map((row) => rect(right - 68, Y(row) - 30, 112, 60, { cls: 'curve', rx: 28, fill: 'none' })).join('');
  return wrap(frame('fig-sums-gap-two', 'The first four terms and the last three terms of the sum of 1 over r minus 1 over r plus 2',
    'Each negative piece is joined by a dashed line to the equal positive piece two rows below it, or has a short line towards the dots where its partner is among the terms not written. Four pieces with no partner are ringed: the first two positive pieces and the last two negative pieces.',
    body, { height: Y(7) + 40 }), 'Every piece finds a partner two rows away, except the four ringed ones.');
}

export const FIGURES = {
  'step-sums-telescoping-chain': cancelInChain,
  'step-sums-telescoping-gaps': gapsOnALine,
  'step-sums-telescoping-gap-two': gapOfTwo,
};
