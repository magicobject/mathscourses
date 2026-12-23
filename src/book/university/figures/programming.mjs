// Pictures for Programming and computation (src/pages/university/programming.html), used on the page as {fig:programming-...}.
import { TINT, frame, rect, text } from '../../alevel/term-figures/draw.mjs';

/** The squares that Euclid's algorithm cuts from a rectangle: as many of the largest as fit, then the same with the strip that is left. */
export function euclidSquares(width, height) {
  const squares = [];
  let [left, top, remainingWidth, remainingHeight] = [0, 0, width, height];
  while (remainingWidth > 0 && remainingHeight > 0) {
    const side = Math.min(remainingWidth, remainingHeight);
    squares.push({ left, top, side });
    if (remainingWidth >= remainingHeight) { left += side; remainingWidth -= side; } else { top += side; remainingHeight -= side; }
  }
  return squares;
}

function euclid() {
  const [width, height] = [84, 30];
  const scale = 5.6;
  const margin = { left: 40, top: 50 };
  const body = euclidSquares(width, height).map(({ left, top, side }, index) => {
    const size = side * scale;
    const [x, y] = [margin.left + left * scale, margin.top + top * scale];
    return rect(x, y, size, size, { fill: index % 2 ? 'var(--white)' : TINT, rx: 0 }) + text(x + size / 2, y + size / 2 + (side < 10 ? 6 : 10), String(side), { cls: side < 10 ? 'small' : 'big' });
  }).join('') + text(margin.left + (width * scale) / 2, 34, '84') + text(20, margin.top + (height * scale) / 2 + 8, '30');
  const picture = frame('programming-euclid', 'A rectangle 84 by 30 cut into squares', 'A rectangle 84 wide and 30 high. Two squares of side 30 are cut from it, then one square of side 24, and four squares of side 6 fill what is left exactly.', body, { height: 240 });
  return `<figure class="figure-lg">${picture}<figcaption>Two squares of side 30, one of side 24, four of side 6: the same 2, 1 and 4 as in the lines above.</figcaption></figure>`;
}

export const FIGURES = { 'programming-euclid': euclid };
