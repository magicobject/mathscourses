// Figures for logic-necessary-sufficient: one set of numbers inside another, and x squared > 4 with five conditions on stacked number lines.
import { frame, seg, rect, dot, text, ring, TINT } from '../../alevel/term-figures/draw.mjs';

const [MIN, MAX] = [-5, 5];
const [X0, X1] = [24, 316];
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
  let body = rect(4, 8, 332, ROW - 4, { fill: 'var(--tint,#e4eefb)' });
  const height = ROWS.length * ROW + 46;
  ROWS.forEach((row, index) => {
    const y = index * ROW + 52;
    body += seg(X(-2), y - 9, X(-2), y + 30, 'guide') + seg(X(2), y - 9, X(2), y + 30, 'guide');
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
    body, { width: 340, height })}<figcaption>A condition is necessary when its thick part covers every thick part of S, and sufficient when its thick part fits inside S.</figcaption></figure>`;
}

/** "from ring is <word> for to ring", as two named boxes joined by a plain line (an arrow would read as "implies"); top is the y of the word. */
const implication = (top, word, from, to) => {
  const boxFor = (x, name) => rect(x, top + 10, 120, 40, { fill: name === 'inner ring' ? TINT : '' }) + text(x + 60, top + 37, name, { cls: 'small' });
  return text(170, top, word, { cls: 'small' }) + boxFor(2, from) + seg(126, top + 30, 214, top + 30) + boxFor(218, to);
};

function nestedRings() {
  const body = ring(170, 132, 112) + ring(170, 162, 72, { fill: TINT })
    + text(170, 52, 'multiples', { cls: 'small' }) + text(170, 76, 'of 4', { cls: 'small' })
    + text(170, 136, 'multiples', { cls: 'small' }) + text(170, 160, 'of 12', { cls: 'small' })
    + dot(154, 192) + text(170, 200, '12', { anchor: 'start' })
    + dot(78, 130) + text(78, 162, '8')
    + implication(272, 'is sufficient for', 'inner ring', 'outer ring')
    + implication(350, 'is necessary for', 'outer ring', 'inner ring');
  return `<figure class="figure-lg">${frame('fig-logic-nested', 'The multiples of 12 drawn as a ring inside the ring of multiples of 4',
    'A large ring holds the multiples of 4 and a smaller ring inside it holds the multiples of 12. The number 12 is inside the small ring and 8 is in the large ring only. Underneath, one line of words says that the inner ring is sufficient for the outer ring, and another that the outer ring is necessary for the inner ring.',
    body, { width: 340, height: 404 })}<figcaption>Being in the inner ring is sufficient for being in the outer one. Being in the outer ring is necessary for being in the inner one, but 8 shows it is not enough.</figcaption></figure>`;
}

export const FIGURES = {
  'logic-necessary-sufficient-rings': nestedRings,
  'logic-necessary-sufficient-lines': sixLines,
};
