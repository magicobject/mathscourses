// Pictures for Calculus and differential equations (src/pages/university/calculus.html), used on the page as
// {fig:calculus-...}. The regions are drawn from the function on the page: f(x, y) = (y - x^2)(y - 3x^2).
import { graph, opts } from '../../alevel/term-figures/draw.mjs';

const lowerCurve = (x) => x ** 2;
const upperCurve = (x) => 3 * x ** 2;
const TOP = 3;

/** The ground of the fog puzzle seen from above: it is below 0 only between the two parabolas. */
function fog() {
  const picture = graph({ xmin: -2, xmax: 2, ymin: -1, ymax: TOP, grid: false, ticks: false, height: 420 });
  picture.shade((x) => Math.min(upperCurve(x), TOP), (x) => Math.min(lowerCurve(x), TOP), -Math.sqrt(TOP), Math.sqrt(TOP));
  picture.curve(lowerCurve).curve(upperCurve);
  picture.straight(1, 0, { cls: 'guide' }).straight(-2, 0, { cls: 'guide' });
  picture.point(0, 0).text(0.35, -0.5, 'you', { anchor: 'start' });
  for (const side of [1, -1]) picture.text(side * 1.24, 2.45, 'below', { cls: 'small' });
  for (const [x, y] of [[0, 2.45], [1.35, 0.4], [-1.35, 0.4]]) picture.text(x, y, 'above', { cls: 'small' });
  const description = 'A map seen from above, with you at the origin. Two curves, y = x squared and y = 3 x squared, touch at the origin and open upwards. The strip between them is shaded and labelled below. The rest is labelled above. Two dashed straight lines through the origin start outside the shaded strip.';
  return `<figure class="figure-lg">${picture.svg(opts('calculus-fog', 'The ground around you, seen from above', description))}<figcaption>The curves are {m:y=x^2} and {m:y=3x^2}. Between them the ground is below 0, and outside them it is above 0. The dashed lines are two of the straight paths you tried.</figcaption></figure>`;
}

export const FIGURES = { 'calculus-fog': fog };
