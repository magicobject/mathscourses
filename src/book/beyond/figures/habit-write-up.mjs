// Figure for habit-write-up: two cases, n > 0 and n < 0, and the one number that neither of them covers.
import { frame, numline, ring, seg, text } from '../../alevel/term-figures/draw.mjs';

function missingCase() {
  const [min, max, x0, x1, y] = [-3, 3, 50, 470, 90];
  const X = (value) => x0 + ((value - min) / (max - min)) * (x1 - x0);
  let body = numline({ y, min, max, x0, x1, ranges: [{ from: min, to: 0 }, { from: 0, to: max }], marks: [{ at: 0, open: true }] });
  body += ring(X(0), y, 14);
  body += text(X(-1.5), y - 30, 'case n < 0') + text(X(1.5), y - 30, 'case n > 0');
  body += seg(X(0), y + 46, X(0), y + 66, 'guide') + text(X(0), y + 92, '0 is in neither case');
  return `<figure class="figure-lg">${frame('fig-writeup-cases', 'A number line covered by the cases n below 0 and n above 0',
    'Thick rays run left and right from 0, one for each case. Both stop at a hollow dot at 0, which has a ring round it and the words 0 is in neither case.',
    body, { height: 200 })}<figcaption>A hollow dot marks an end that is left out. Both cases leave out 0.</figcaption></figure>`;
}

export const FIGURES = { 'habit-write-up-cases': missingCase };
