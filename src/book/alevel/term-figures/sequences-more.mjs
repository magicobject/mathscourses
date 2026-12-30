// More pictures for sequences-and-series glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/sequences.mjs. Graphs are drawn from their functions with graph(); tables, boxes, bars and
// dot patterns are drawn in pixel coordinates with the helpers of draw.mjs.
import { frame, clearGraph as graph, opts, text, rect, seg, dot, arrow, numline, box, ring, TINT } from './draw.mjs';

const TIMES = '\u00d7';
const POUND = '\u00a3';

/** Pascal's triangle, rows 0 to 5, with one entry circled. */
function pascal(id, title, desc, { mark, caption }) {
  const rows = 6;
  let body = '';
  const binom = (n, k) => { let v = 1; for (let i = 1; i <= k; i += 1) v = (v * (n - k + i)) / i; return Math.round(v); };
  for (let n = 0; n < rows; n += 1) {
    for (let k = 0; k <= n; k += 1) {
      const x = 270 + (k - n / 2) * 64;
      const y = 44 + n * 48;
      const picked = mark && mark[0] === n && mark[1] === k;
      if (picked) body += ring(x, y - 8, 24, { cls: 'curve', fill: TINT });
      body += text(x, y, String(binom(n, k)), { cls: picked ? 'alt' : '' });
    }
    body += text(30, 44 + n * 48, `n = ${n}`, { cls: 'small', anchor: 'start' });
  }
  body += text(270, 350, caption, { cls: 'alt' });
  return frame(id, title, desc, body, { height: 372 });
}

function binomialFigure() {
  const body = text(260, 50, '(a + b)^n', { cls: 'big alt' })
    + box(150, 150, 90, 70, 'a', { fill: TINT }) + text(235, 160, '+', { cls: 'big' }) + box(320, 150, 90, 70, 'b', { fill: TINT })
    + text(235, 232, 'two terms: a binomial', {})
    + text(110, 290, 'x + 5', { cls: 'alt' }) + text(260, 290, '2 \u2212 3x', { cls: 'alt' }) + text(410, 290, '1 + 2x', { cls: 'alt' })
    + text(260, 335, 'each of these is a binomial', { cls: 'small' });
  return frame('binomial', 'A binomial', 'Two boxes, a and b, joined by a plus sign, with the note two terms: a binomial. Above is the expression a plus b to the power n, a binomial raised to a power. Below are three examples of binomials: x plus 5, 2 minus 3x and 1 plus 2x.', body);
}

function generalTerm() {
  const terms = [['32', 'x^0'], ['240', 'x'], ['720', 'x^2'], ['1080', 'x^3'], ['810', 'x^4'], ['243', 'x^5']];
  let body = text(260, 36, '(2 + 3x)^5', { cls: 'big alt' });
  terms.forEach(([coefficient, power], r) => {
    const cx = 52 + r * 83.2;
    body += text(cx, 96, `r = ${r}`, { cls: 'small' });
    body += rect(cx - 38, 112, 76, 104, { fill: r === 2 ? TINT : '', cls: r === 2 ? 'box curve' : 'box' });
    body += text(cx, 160, coefficient, { cls: r === 2 ? 'alt' : '' }) + text(cx, 196, power, { cls: 'small' });
  });
  body += text(260, 262, 'the term for r = 2', { cls: 'alt' })
    + text(260, 304, '5C2 \u00d7 2^3 \u00d7 (3x)^2 = 10 \u00d7 8 \u00d7 9x^2 = 720x^2', { cls: 'small' });
  return frame('general-term', 'One term of a binomial expansion', 'The six terms of the expansion of 2 plus 3x, all to the power 5, in boxes labelled r equals 0 to 5. Each box shows a number and a power of x: 32, 240 x, 720 x squared, 1080 x cubed, 810 x to the 4 and 243 x to the 5. The box for r equals 2 is highlighted, with the working that gives its value, 720 x squared.', body, { height: 330 });
}

function factorial() {
  let body = text(260, 54, '5!', { cls: 'big alt' });
  const nums = [5, 4, 3, 2, 1];
  nums.forEach((n, i) => {
    body += box(44 + i * 82, 140, 52, 64, String(n), { fill: TINT });
    if (i < 4) body += text(85 + i * 82, 150, TIMES, { cls: 'big' });
  });
  body += text(412, 150, '=', { cls: 'big' }) + text(474, 150, '120', { cls: 'big alt' })
    + text(260, 242, 'multiply every whole number', {}) + text(260, 270, 'from 5 down to 1', {})
    + text(260, 318, '5 different things can be lined up in 120 ways', { cls: 'small' });
  return frame('factorial', 'A factorial', 'Five boxes holding 5, 4, 3, 2 and 1 in a row, with a times sign between each pair, followed by an equals sign and 120. This shows that 5 factorial, written 5!, is 5 times 4 times 3 times 2 times 1, which is 120.', body, { height: 330 });
}

function binomialExpansion() {
  const cols = [90, 210, 330, 450];
  const coeff = [1, 3, 3, 1];
  const raw = ['1', '3(2x)', '3(2x)^2', '(2x)^3'];
  const done = ['1', '6x', '12x^2', '8x^3'];
  let body = text(260, 34, '(1 + 2x)^3', { cls: 'big alt' }) + text(14, 78, 'coefficient', { cls: 'small', anchor: 'start' });
  cols.forEach((x, i) => {
    body += ring(x, 112, 24, { cls: 'curve', fill: TINT }) + text(x, 120, String(coeff[i]), { cls: 'alt' });
    body += arrow(x, 140, x, 176, { width: 3 });
    body += box(x, 214, 108, 56, raw[i], { cls: 'small' });
    body += arrow(x, 246, x, 282, { width: 3 });
    body += text(x, 318, done[i]);
    if (i < 3) body += text(x + 60, 318, '+', { cls: 'big' });
  });
  body += text(260, 356, 'row 3 of Pascal\u2019s triangle gives the coefficients', { cls: 'small' });
  return frame('binomial-expansion', 'Expanding a binomial', 'The expansion of 1 plus 2x, all cubed. Four circled numbers 1, 3, 3 and 1, the binomial coefficients, sit above four boxes holding the terms 1, 3 times 2x, 3 times 2x squared and 2x cubed. Arrows lead down to the simplified terms 1, 6x, 12x squared and 8x cubed, joined by plus signs.', body, { height: 376 });
}

function initialTerm() {
  const row = (y, values, label) => {
    let s = text(20, y - 56, label, { cls: 'alt', anchor: 'start' });
    values.forEach((v, i) => {
      const cx = 64 + i * 132;
      s += box(cx, y, 84, 60, String(v), { fill: i === 0 ? TINT : '', cls: i === 0 ? 'alt' : '' });
      if (i < 3) s += arrow(cx + 46, y, cx + 84, y, { width: 3 });
    });
    return s;
  };
  const body = row(110, [3, 7, 15, 31], 'u_1 = 3') + row(250, [1, 3, 7, 15], 'u_1 = 1')
    + text(260, 322, 'same rule each time: double and add 1', { cls: 'small' }) + text(260, 348, 'a different start gives a different sequence', { cls: 'small' });
  return frame('initial-term', 'The initial term changes the sequence', 'Two rows of boxes joined by arrows, both made by the rule double the last term and add 1. The first row starts with the initial term 3 and goes 3, 7, 15, 31. The second row starts with the initial term 1 and goes 1, 3, 7, 15. The first box of each row is highlighted.', body, { height: 360 });
}

function seriesFigure() {
  let body = text(14, 36, 'sequence', { cls: 'alt', anchor: 'start' });
  [2, 4, 6, 8].forEach((v, i) => { body += box(60 + i * 100, 100, 70, 60, String(v)); });
  body += text(14, 200, 'series', { cls: 'alt', anchor: 'start' });
  [2, 4, 6, 8].forEach((v, i) => {
    body += box(60 + i * 100, 264, 70, 60, String(v), { fill: TINT });
    if (i < 3) body += text(110 + i * 100, 274, '+', { cls: 'big' });
  });
  body += text(445, 274, '= 20', { cls: 'big alt', anchor: 'start' });
  return frame('series', 'A sequence and its series', 'Top row: the sequence 2, 4, 6, 8, four separate numbers in boxes. Bottom row: the same four numbers added together with plus signs, with the total equals 20. The sequence is the list and the series is the sum of the list.', body, { height: 360 });
}

function partialSum() {
  const terms = [2, 4, 6, 8];
  const unit = 12;
  let body = '';
  terms.forEach((_, n) => {
    const cx = 80 + n * 120;
    let base = 300;
    for (let k = 0; k <= n; k += 1) {
      const h = terms[k] * unit;
      body += rect(cx - 40, base - h, 80, h, { fill: TINT, rx: 0 }) + text(cx, base - h / 2 + 7, String(terms[k]), { cls: 'small' });
      base -= h;
    }
    const total = terms.slice(0, n + 1).reduce((a, b) => a + b, 0);
    body += text(cx, 330, `S_${n + 1} = ${total}`, { cls: 'alt' });
  });
  return frame('partial-sum', 'Partial sums', 'Four bars standing side by side, each one a stack of the terms of 2, 4, 6, 8 and so on. The first bar holds only 2 and is labelled S1 equals 2. The second holds 2 and 4 and is S2 equals 6. The third holds 2, 4 and 6 and is S3 equals 12. The fourth holds 2, 4, 6 and 8 and is S4 equals 20. Each bar is the total of the first few terms.', body, { height: 360 });
}

function arithmeticMean() {
  const X = (v) => 50 + ((v - 5) / 12) * 420;
  const arc = (a, b) => `<path class="line" d="M${X(a)} 130 Q${(X(a) + X(b)) / 2} 80 ${X(b)} 130" style="fill:none"/>${text((X(a) + X(b)) / 2, 96, '+ 4', { cls: 'alt' })}`;
  const body = arc(7, 11) + arc(11, 15)
    + numline({ y: 190, min: 5, max: 17, step: 2, marks: [{ at: 7 }, { at: 11 }, { at: 15 }] })
    + text(X(11), 168, '11', { cls: 'alt' })
    + text(260, 290, '(7 + 15) \u00f7 2 = 11', { cls: 'alt' })
    + text(260, 330, 'the middle term is the mean of the two beside it', { cls: 'small' });
  return frame('arithmetic-mean', 'The arithmetic mean sits half way', 'A number line with filled circles at 7, 11 and 15. Two arcs, each labelled plus 4, show that 11 is 4 more than 7 and 15 is 4 more than 11. So 11 is exactly half way between 7 and 15: it is their arithmetic mean.', body, { height: 360 });
}

function reverseAndAdd() {
  const cols = [170, 280, 390];
  let body = text(60, 76, 'S =', { anchor: 'end', cls: 'alt' }) + text(60, 146, 'S =', { anchor: 'end', cls: 'alt' }) + text(60, 246, '2S =', { anchor: 'end', cls: 'alt' });
  const down = ['3', '7', '11'];
  const up = ['11', '7', '3'];
  cols.forEach((x, i) => {
    body += text(x, 76, down[i]) + text(x, 146, up[i]) + text(x, 246, '14', { cls: 'alt' });
    body += seg(x, 90, x, 128, 'guide');
    if (i < 2) body += text(x + 55, 76, '+') + text(x + 55, 146, '+') + text(x + 55, 246, '+');
  });
  body += seg(110, 180, 450, 180, 'line')
    + text(260, 300, 'every column adds to 14', { cls: 'small' })
    + text(260, 338, '2S = 3 \u00d7 14, so S = 21');
  return frame('reverse-and-add', 'Reverse and add', 'Three rows. The first writes the series 3 plus 7 plus 11. The second writes it backwards, 11 plus 7 plus 3, underneath. A line is drawn and the third row adds them column by column: every column adds to 14, so twice the sum equals 3 times 14, and the sum is 21.', body, { height: 360 });
}

function naturalNumberSum() {
  const n = 5;
  const gap = 44;
  let body = '';
  for (let row = 1; row <= n; row += 1) {
    for (let col = 1; col <= n + 1; col += 1) body += dot(150 + (col - 1) * gap, 44 + (row - 1) * gap, 12, col <= row ? 'pt' : 'pt-open');
    body += text(112, 44 + (row - 1) * gap + 8, String(row), { cls: 'small', anchor: 'end' });
  }
  body += text(260, 290, 'filled dots: 1 + 2 + 3 + 4 + 5 = S', { cls: 'alt' })
    + text(260, 324, 'open dots: the same again', {})
    + text(260, 360, '2S = 5 \u00d7 6, so S = 15', { cls: 'alt' });
  return frame('natural-number-sum', 'Adding 1 to n with dots', 'A grid of dots, 5 rows by 6 columns. In row 1 one dot is filled, in row 2 two are filled, and so on up to five filled in row 5, making a staircase of filled dots. The empty dots that are left over form the same staircase turned upside down. Together the filled and open dots fill a 5 by 6 rectangle, so twice the sum 1 to 5 is 5 times 6.', body, { height: 384 });
}

function compoundInterest() {
  const values = [0, 1, 2, 3, 4].map((n) => 500 * 1.06 ** n);
  let body = text(260, 36, `${POUND}500 at 6% a year`, { cls: 'big alt' }) + text(260, 72, `each year: ${TIMES} 1.06`, { cls: 'small' });
  values.forEach((v, n) => {
    const cx = 62 + n * 99;
    const h = v * 0.3;
    body += rect(cx - 34, 300 - h, 68, h, { fill: TINT, rx: 0 }) + text(cx, 300 - h - 10, `${POUND}${v.toFixed(2).replace(/\.00$/, '')}`, { cls: 'small' });
    body += text(cx, 330, `year ${n}`, { cls: 'small' });
  });
  return frame('compound-interest', 'Compound interest', 'Five bars for the value of 500 pounds invested at 6 percent a year: 500 pounds at the start, then 530, 561.80, 595.51 and 631.24 pounds after one to four years. Each bar is 1.06 times as tall as the one before, and each is labelled with its value.', body, { height: 360 });
}

function approximation() {
  const p = graph({ xmin: -1, xmax: 3, ymin: -0.5, ymax: 3, xstep: 1, ystep: 0.5 });
  p.curve((x) => Math.sqrt(1 + x), { from: -1 });
  p.curve((x) => 1 + x / 2, { cls: 'curve-b' });
  p.curve((x) => 1 + x / 2 - (x * x) / 8, { cls: 'curve-c' });
  p.line(1.1, 1.0, 1.4, 1.0, { cls: 'curve' }).text(1.5, 1.0, 'exact: (1 + x)^(1/2)', { cls: 'small', anchor: 'start', dy: 7 });
  p.line(1.1, 0.65, 1.4, 0.65, { cls: 'curve-b' }).text(1.5, 0.65, '1 + x/2', { cls: 'small', anchor: 'start', dy: 7 });
  p.line(1.1, 0.3, 1.4, 0.3, { cls: 'curve-c' }).text(1.5, 0.3, '1 + x/2 - x^2/8', { cls: 'small', anchor: 'start', dy: 7 });
  return p.svg(opts('approximation', 'Closer and closer approximations', 'Three curves on one grid. The solid curve is the exact y equals the square root of 1 plus x. The dashed line is the first approximation, 1 plus x over 2. The dotted curve is the second, 1 plus x over 2 minus x squared over 8. For small x all three agree closely; the second approximation stays closer to the exact curve for longer than the first.'));
}

function binomialExpansionRational() {
  // Numbers that a line or a curve would run through are moved off it (-1, 1 and -2) or left out (1 up the y-axis, where
  // both curves start). The wording about the dashed curve and the range goes under the graph.
  const p = graph({
    xmin: -2, xmax: 2, ymin: -3, ymax: 6, xstep: 1, ystep: 1, height: 430, bottom: 122,
    xtickFormat: (v) => (v === 2 ? '2' : ''), ytickFormat: (v) => (v === 1 ? '' : String(v).replace('-', '\u2212')),
  });
  p.vline(-1).vline(1);
  p.curve((x) => 1 / (1 + x));
  p.curve((x) => 1 - x + x * x - x ** 3, { cls: 'curve-b' });
  p.text(-2, 0, '-2', { cls: 'small', dy: -16 });
  p.text(-1, 0, '-1', { cls: 'small', anchor: 'start', dx: 8, dy: 32 }).text(1, 0, '1', { cls: 'small', anchor: 'end', dx: -8, dy: 32 });
  p.text(1.95, 0.6, '1/(1 + x)', { cls: 'alt small', anchor: 'end', dy: -6 });
  p.note(260, 376, 'dashed: 1 - x + x\u00b2 - x\u00b3', { cls: 'small', anchor: 'middle' });
  p.note(260, 412, 'valid for -1 < x < 1', { cls: 'alt small', anchor: 'middle' });
  return p.svg(opts('binomial-expansion-rational', 'The expansion only works inside the range of validity', 'The curve y equals 1 over 1 plus x (solid) and the first four terms of its expansion, 1 minus x plus x squared minus x cubed (dashed). Between the dashed vertical lines at x equals minus 1 and x equals 1 the two curves lie close together, especially near x equals 0. Outside those lines the expansion drifts far from the curve.'));
}

export const FIGS = {
  binomial: binomialFigure(),
  'general-term': generalTerm(),
  factorial: factorial(),
  ncr: pascal('ncr', 'Choosing r things from n: Pascal\u2019s triangle', 'Pascal\u2019s triangle from row 0 to row 5. Each number is the sum of the two above it. In row 5 the third number, 10, is circled: it is 5 choose 2, the number of ways to choose 2 things from 5.', { mark: [5, 2], caption: `5C2 = 10 : row 5, place 2` }),
  'binomial-expansion': binomialExpansion(),
  'binomial-expansion-rational': binomialExpansionRational(),
  approximation: approximation(),
  'initial-term': initialTerm(),
  series: seriesFigure(),
  'partial-sum': partialSum(),
  'arithmetic-mean': arithmeticMean(),
  'reverse-and-add': reverseAndAdd(),
  'natural-number-sum': naturalNumberSum(),
  'compound-interest': compoundInterest(),
};
