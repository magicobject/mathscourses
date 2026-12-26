// Figures for gym-inequalities: sign charts and distance windows. The signs, stretches and ends are computed.
import { arrow, frame, numline, poly, seg, text } from '../../alevel/term-figures/draw.mjs';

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

/** The points less than, or more than, `reach` away from `centre`, on a number line with an arrow of length `reach` each way. */
function distancePanel({ y, centre, reach, inside, heading }) {
  const [x0, x1, min, max] = [50, 470, -5, 7];
  const X = (value) => x0 + ((value - min) / (max - min)) * (x1 - x0);
  const ends = [centre - reach, centre + reach];
  const ranges = inside ? [{ from: ends[0], to: ends[1] }] : [{ from: min, to: ends[0] }, { from: ends[1], to: max }];
  let body = text(260, y - 76, heading, { cls: 'small' }) + numline({ y, min, max, x0, x1, ranges, marks: ends.map((at) => ({ at, open: true })) });
  // the two rays carry on to the arrow heads
  if (!inside) body += [[x0 - 14, x0], [x1, x1 + 14]].map(([from, to]) => `<line class="curve" x1="${from}" y1="${y}" x2="${to}" y2="${y}" style="stroke-width:10;stroke-linecap:butt"/>`).join('');
  body += seg(X(centre), y - 44, X(centre), y + 10, 'line');
  for (const end of ends) body += arrow(X(centre), y - 26, X(end), y - 26, { width: 3 }) + text((X(centre) + X(end)) / 2, y - 36, String(reach), { cls: 'small' });
  return body;
}

function distances() {
  const body = distancePanel({ y: 108, centre: 1, reach: 3, inside: true, heading: 'less than 3 away from 1' })
    + distancePanel({ y: 278, centre: 1, reach: 3, inside: false, heading: 'more than 3 away from 1' });
  return wrap(frame('fig-ineq-distance', 'Two number lines showing the points less than 3 away from 1 and more than 3 away from 1',
    'On each line an upright marks the centre 1, with an arrow of length 3 to each side and hollow dots where the arrows end. On the first line the stretch between the dots is drawn thick. On the second the two stretches outside the dots are drawn thick.',
    body, { height: 326 }), 'Less than 3 away is one stretch around 1. More than 3 away is the two stretches outside it. Hollow ends are left out.');
}

export const FIGURES = {
  'gym-inequalities-distance': distances,
  'gym-inequalities-quadratic': quadratic,
  'gym-inequalities-three-brackets': threeBrackets,
  'gym-inequalities-repeated': repeated,
};
