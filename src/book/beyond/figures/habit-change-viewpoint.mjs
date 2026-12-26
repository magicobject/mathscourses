// Figures for habit-change-viewpoint: pairs counted column by column, and a small square placed in a grid.
import { frame, text, seg, rect, ring, dot, TINT } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

/** The whole-number points with ab <= 10, the column a = 2 picked out and each column's count written under it. */
function pairs() {
  const limit = 10;
  const X = (a) => 120 + (a - 1) * 40;
  const Y = (b) => 330 - (b - 1) * 30;
  const countFor = (a) => Math.floor(limit / a);
  const column = 2;
  let body = rect(X(column) - 17, Y(countFor(column)) - 16, 34, Y(1) - Y(countFor(column)) + 32, { cls: 'line', fill: TINT });
  body += seg(80, 360, 500, 360, 'axis') + seg(80, 360, 80, 40, 'axis');
  let curve = '';
  for (let step = 0; step <= 200; step += 1) {
    const a = 1 + ((limit - 1) * step) / 200;
    curve += `${step ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(limit / a).toFixed(1)} `;
  }
  body += `<path class="guide" d="${curve.trim()}"/>`;
  for (let a = 1; a <= limit; a += 1) {
    for (let b = 1; b <= countFor(a); b += 1) body += dot(X(a), Y(b), 8);
    body += text(X(a), 388, String(a), { cls: 'small' }) + text(X(a), 426, String(countFor(a)));
  }
  for (const b of [1, 5, 10]) body += seg(74, Y(b), 86, Y(b), 'tick') + text(68, Y(b) + 7, String(b), { cls: 'small', anchor: 'end' });
  body += text(80, 26, 'b', { cls: 'alt' }) + text(72, 388, 'a', { cls: 'alt', anchor: 'end' }) + text(72, 426, 'count', { cls: 'small', anchor: 'end' });
  body += text(X(5), Y(5), `ab = ${limit}`, { cls: 'alt' });
  const counts = Array.from({ length: limit }, (_, index) => countFor(index + 1));
  return wrap(frame('fig-view-pairs', `The pairs of positive whole numbers with ab at most ${limit}`,
    `Dots at the whole-number points (a, b) on or under the curve ab = ${limit}, for a from 1 to ${limit}. The column a = ${column} is boxed. Under the columns their counts are written: ${counts.join(', ')}.`,
    body, { height: 440 }),
  'Hold a fixed, and count the values of b in that column. Adding the columns counts every pair once.');
}

/** A 4 by 4 grid, one 2 by 2 square shaded, and every place its upper left corner can go. */
function squares() {
  const [cells, small, side, left, top] = [4, 2, 70, 120, 20];
  const places = cells - small + 1;
  let body = rect(left + side, top + side, small * side, small * side, { cls: 'line', fill: TINT, rx: 0 });
  for (let index = 0; index <= cells; index += 1) {
    body += seg(left + index * side, top, left + index * side, top + cells * side);
    body += seg(left, top + index * side, left + cells * side, top + index * side);
  }
  for (let column = 0; column < places; column += 1) {
    for (let row = 0; row < places; row += 1) body += dot(left + column * side, top + row * side, 9);
  }
  body += ring(left + side, top + side, 17);
  return wrap(frame('fig-view-squares', 'Where a 2 by 2 square can sit in a 4 by 4 grid',
    'A grid of 16 unit squares with one 2 by 2 square shaded. Dots mark every point where the upper left corner of such a square can go: three across and three down. The corner of the shaded square is circled.',
    body, { height: top * 2 + cells * side }),
  'Each dot is one place for the upper left corner (circled for the shaded square). Three across and three down make nine places.');
}

export const FIGURES = {
  'habit-change-viewpoint-pairs': pairs,
  'habit-change-viewpoint-squares': squares,
};
