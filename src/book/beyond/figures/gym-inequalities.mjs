// Figures for gym-inequalities: sign charts. The signs and the solution stretches are computed from the expression.
import { frame, numline, poly, text } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

/**
 * A sign chart on a number line: a plus or minus over each region, the test number tried in it (a diamond on the line),
 * and the solution set drawn thick, with hollow or filled ends.
 */
function signChart({ id, title, desc, fn, critical, tests, holds, strict, min, max }) {
  const [x0, x1, y] = [50, 470, 130];
  const X = (value) => x0 + ((value - min) / (max - min)) * (x1 - x0);
  const edges = [min - 1, ...critical, max + 1];
  const regions = edges.slice(1).map((to, index) => ({ from: edges[index], to, test: tests[index] }));
  const ranges = regions.filter((region) => holds(fn(region.test))).map((region) => ({ from: region.from, to: region.to }));
  const marks = critical.map((at) => ({ at, open: strict }));
  let body = numline({ y, min, max, x0, x1, ranges, marks });
  // a stretch that runs off the scale is carried on to the arrow head, so it does not look as if it stops at the last tick
  if (ranges.some((range) => range.to > max)) body += `<line class="curve" x1="${x1}" y1="${y}" x2="${x1 + 14}" y2="${y}" style="stroke-width:10;stroke-linecap:butt"/>`;
  if (ranges.some((range) => range.from < min)) body += `<line class="curve" x1="${x0 - 14}" y1="${y}" x2="${x0}" y2="${y}" style="stroke-width:10;stroke-linecap:butt"/>`;
  for (const region of regions) {
    const middle = (X(Math.max(region.from, min)) + X(Math.min(region.to, max))) / 2;
    body += text(middle, 56, fn(region.test) > 0 ? '+' : '−', { cls: 'big' });
    body += poly([[X(region.test), y - 11], [X(region.test) + 8, y], [X(region.test), y + 11], [X(region.test) - 8, y]], { fill: 'var(--ink)' });
  }
  return frame(id, title, desc, body, { height: 180 });
}

const quadratic = () => wrap(signChart({
  id: 'fig-ineq-quadratic',
  title: 'A sign chart for x squared − 5x + 4 less than 0',
  desc: 'A number line with hollow dots at 1 and 4. The signs over the three regions are plus, minus and plus, and the stretch between 1 and 4 is drawn thick.',
  fn: (x) => x * x - 5 * x + 4,
  critical: [1, 4],
  tests: [0, 2, 5],
  holds: (value) => value < 0,
  strict: true,
  min: -1,
  max: 6,
}), 'Diamonds show the test numbers 0, 2 and 5. The thick stretch is where the inequality holds; hollow ends are left out.');

const threeBrackets = () => wrap(signChart({
  id: 'fig-ineq-cubic',
  title: 'A sign chart for (x + 1)(x − 2)(x − 5) greater than 0',
  desc: 'A number line with hollow dots at −1, 2 and 5. The signs over the four regions are minus, plus, minus and plus. The stretches between −1 and 2 and to the right of 5 are drawn thick, the last one running on past the end of the scale.',
  fn: (x) => (x + 1) * (x - 2) * (x - 5),
  critical: [-1, 2, 5],
  tests: [-2, 0, 3, 6],
  holds: (value) => value > 0,
  strict: true,
  min: -3,
  max: 7,
}), 'Three critical values give four regions. Diamonds show the test numbers −2, 0, 3 and 6.');

const repeated = () => wrap(signChart({
  id: 'fig-ineq-repeated',
  title: 'A sign chart for x(x − 3) squared at least 0',
  desc: 'A number line with filled dots at 0 and 3. The signs over the three regions are minus, plus and plus. Everything from 0 to the right is drawn thick, running on past the end of the scale.',
  fn: (x) => x * (x - 3) ** 2,
  critical: [0, 3],
  tests: [-1, 1, 5],
  holds: (value) => value >= 0,
  strict: false,
  min: -2,
  max: 6,
}), 'Diamonds show the test numbers −1, 1 and 5. The sign does not change at 3, the root of the squared bracket. Filled ends are included.');

export const FIGURES = {
  'gym-inequalities-quadratic': quadratic,
  'gym-inequalities-three-brackets': threeBrackets,
  'gym-inequalities-repeated': repeated,
};
