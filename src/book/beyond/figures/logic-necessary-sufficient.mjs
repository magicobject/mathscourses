// Figure for logic-necessary-sufficient: the statement x squared > 4 and five conditions on stacked number lines.
import { frame, seg, rect, dot, text } from '../../alevel/term-figures/draw.mjs';

const [MIN, MAX] = [-5, 5];
const [X0, X1] = [40, 480];
const X = (value) => X0 + ((value - MIN) / (MAX - MIN)) * (X1 - X0);
const ROW = 74;

/** Each row: its name, the stretches where it is true, and its end points (hollow: the end is left out). */
const ROWS = [
  { name: 'S: x^2 > 4', stretches: [[MIN, -2], [2, MAX]], ends: [-2, 2] },
  { name: '(a) x > 3: sufficient only', stretches: [[3, MAX]], ends: [3] },
  { name: '(b) |x| > 2: both', stretches: [[MIN, -2], [2, MAX]], ends: [-2, 2] },
  { name: '(c) x > 1: neither', stretches: [[1, MAX]], ends: [1] },
  { name: '(d) x ≠ 0: necessary only', stretches: [[MIN, 0], [0, MAX]], ends: [0] },
  { name: '(e) x > 2: sufficient only', stretches: [[2, MAX]], ends: [2] },
];

function sixLines() {
  let body = rect(8, 8, 504, ROW - 4, { fill: 'var(--tint,#e4eefb)' });
  const height = ROWS.length * ROW + 46;
  body += seg(X(-2), 18, X(-2), ROWS.length * ROW + 8, 'guide') + seg(X(2), 18, X(2), ROWS.length * ROW + 8, 'guide');
  ROWS.forEach((row, index) => {
    const y = index * ROW + 52;
    body += text(X0, y - 18, row.name, { cls: 'small', anchor: 'start' });
    body += seg(X0 - 12, y, X1 + 12, y, 'axis');
    for (const [from, to] of row.stretches) body += `<line class="curve" x1="${X(from)}" y1="${y}" x2="${X(to)}" y2="${y}" style="stroke-width:10;stroke-linecap:butt"/>`;
    for (const end of row.ends) body += dot(X(end), y, 8, 'pt-open');
  });
  for (let value = MIN; value <= MAX; value += 1) {
    const y = ROWS.length * ROW + 14;
    body += seg(X(value), y - 8, X(value), y, 'tick') + text(X(value), y + 24, String(value).replace('-', '−'), { cls: 'small' });
  }
  return `<figure class="figure-lg">${frame('fig-logic-six-lines', 'The statement x squared greater than 4 and five conditions drawn on number lines with one scale',
    'Six number lines, one above another. The first shows where x squared is greater than 4: left of −2 and right of 2. The others show each condition from (a) to (e) as thick stretches, with dashed uprights at −2 and 2 running down all six.',
    body, { height })}<figcaption>A condition is necessary when its line covers every thick part of S, and sufficient when its thick part fits inside S.</figcaption></figure>`;
}

export const FIGURES = { 'logic-necessary-sufficient-lines': sixLines };
