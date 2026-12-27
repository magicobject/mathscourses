// Figure for habit-estimate-bound: a square root trapped between two whole numbers, with their squares above.
import { frame, rect, seg, text, dot, TINT } from '../../alevel/term-figures/draw.mjs';

const [below, target, above] = [26, 700, 27];

function trappedRoot() {
  const root = Math.sqrt(target);
  const [x0, x1, y] = [80, 440, 90];
  const X = (value) => x0 + ((value - below) / (above - below)) * (x1 - x0);
  let body = rect(x0, y - 18, x1 - x0, 36, { fill: TINT, rx: 0 }) + seg(x0 - 50, y, x1 + 50, y, 'axis');
  for (const [at, square, under] of [[below, below ** 2, String(below)], [root, target, `√${target}`], [above, above ** 2, String(above)]]) {
    body += seg(X(at), y - 26, X(at), y + 26, 'line') + text(X(at), y - 40, String(square)) + text(X(at), y + 56, under);
  }
  body += dot(X(root), y, 9);
  body += text(30, y - 40, 'n^2', { cls: 'small alt' }) + text(30, y + 54, 'n', { cls: 'small alt' });
  return `<figure class="figure-lg">${frame('fig-estimate-root', `The square root of ${target} between ${below} and ${above}`,
    `A number line with three marks. Under them are ${below}, the square root of ${target} and ${above}; above them are their squares, ${below ** 2}, ${target} and ${above ** 2}. The stretch between the outer marks is tinted.`,
    body, { height: 160 })}<figcaption>For positive numbers, the bigger square has the bigger root. So ${target} between ${below ** 2} and ${above ** 2} puts √${target} between ${below} and ${above}.</figcaption></figure>`;
}

export const FIGURES = { 'habit-estimate-bound-root': trappedRoot };
