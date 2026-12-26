// Figure for logic-judging-proofs: the cubic of the worked example, with its turning points and three crossings.
import { graph, opts, ring } from '../../alevel/term-figures/draw.mjs';

const cubic = (x) => x ** 3 - 3 * x + 1;

/** The root of the cubic between low and high, where it changes sign, by halving. */
function rootBetween(low, high) {
  let [from, to] = [low, high];
  for (let step = 0; step < 50; step += 1) {
    const middle = (from + to) / 2;
    if (Math.sign(cubic(middle)) === Math.sign(cubic(from))) from = middle;
    else to = middle;
  }
  return from;
}

function threeRoots() {
  const p = graph({ xmin: -2.4, xmax: 2.4, ymin: -2.5, ymax: 4.5, height: 400, tickLabels: false });
  p.curve(cubic);
  for (const [low, high] of [[-2, -1], [0, 1], [1, 2]]) p.raw(ring(p.X(rootBetween(low, high)), p.Y(0), 13));
  p.point(-1, cubic(-1), { label: '(−1, 3)', dx: 0, dy: -18, anchor: 'middle' });
  p.point(1, cubic(1), { label: '(1, −1)', dx: 0, dy: 36, anchor: 'middle' });
  p.text(-2.35, 4.1, 'y = x^3 - 3x + 1', { cls: 'alt small', anchor: 'start' });
  const svg = p.svg(opts('fig-logic-cubic', 'The graph of y = x cubed minus 3x plus 1',
    'A cubic that rises to a turning point at (−1, 3) above the x-axis, falls to one at (1, −1) below it, then rises again. The three places where it crosses the x-axis are ringed.'));
  return `<figure class="figure-lg">${svg}<figcaption>One turning point is above the axis and the other below it, so the curve crosses three times.</figcaption></figure>`;
}

export const FIGURES = { 'logic-judging-proofs-cubic': threeRoots };
