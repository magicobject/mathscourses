// Pictures for the pure options glossary terms (strand fp-options): { '<term id>': '<svg ...>' }. Keys are ids in
// ../glossary/options.mjs. Drawn with the A-level helpers (pixel pictures with frame(), graphs with equal() and graph()), in the
// figure classes of public/css/book-alevel.css. The surfaces are wireframes in a simple oblique view: x runs down to the left,
// y to the right and z up, and every point is worked out from the function named beside it. docs/glossary-structure.md, "Diagrams".
import { frame, graph, equal, opts, text, seg, ring, dot, rect, poly, arrow, box, TINT, SOLID } from '../../alevel/term-figures/draw.mjs';
import { unlabelledMinusOne } from './tick-labels.mjs';

const TIMES = '\u00d7';
const round = (n) => Math.round(n * 100) / 100;

/** A thick outline (no fill) in the strand colour, for picking out one part of a picture. */
const outline = (x, y, w, h, { dash = '' } = {}) => `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="6" style="fill:none;stroke:var(--strand,var(--navy));stroke-width:5${dash ? `;stroke-dasharray:${dash}` : ''}"/>`;

/** Points evenly round a circle, the first at the top, going clockwise. */
const roundCircle = (cx, cy, r, count) => Array.from({ length: count }, (_, k) => [cx + r * Math.sin((2 * Math.PI * k) / count), cy - r * Math.cos((2 * Math.PI * k) / count)]);

/** An arrow along the chord from p to q, pulled back by `gap` pixels at each end so it clears the dots. */
function chordArrow([x1, y1], [x2, y2], gap = 18, o = {}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  return arrow(x1 + ux * gap, y1 + uy * gap, x2 - ux * gap, y2 - uy * gap, o);
}

/** A curved arrow round (cx, cy) from angle a0 to a1 (radians, screen angles, so increasing is clockwise). */
function arcArrow(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1 - 0.12);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [tx, ty] = p(a1);
  const dx = -Math.sin(a1);
  const dy = Math.cos(a1);
  const bx = tx - dx * 16;
  const by = ty - dy * 16;
  return `<path class="curve" d="M${round(x0)},${round(y0)} A${r},${r} 0 ${large} 1 ${round(x1)},${round(y1)}"/>`
    + `<polygon points="${round(tx)},${round(ty)} ${round(bx - dy * 9)},${round(by + dx * 9)} ${round(bx + dy * 9)},${round(by - dx * 9)}" style="fill:var(--strand,var(--navy))"/>`;
}

// ---------- Groups ----------

function cayleyTable() {
  const cell = 58;
  const x0 = 150;
  const y0 = 62;
  const elements = [0, 1, 2, 3];
  const rowPicked = 2;
  const columnPicked = 3;
  let body = rect(x0, y0, cell, cell, { rx: 0, fill: TINT }) + text(x0 + cell / 2, y0 + cell / 2 + 9, '+', { cls: 'big' });
  elements.forEach((element, i) => {
    body += rect(x0 + (i + 1) * cell, y0, cell, cell, { rx: 0, fill: TINT }) + text(x0 + (i + 1.5) * cell, y0 + cell / 2 + 9, String(element), { cls: 'alt' });
    body += rect(x0, y0 + (i + 1) * cell, cell, cell, { rx: 0, fill: TINT }) + text(x0 + cell / 2, y0 + (i + 1.5) * cell + 9, String(element), { cls: 'alt' });
  });
  elements.forEach((row, i) => elements.forEach((column, j) => {
    body += rect(x0 + (j + 1) * cell, y0 + (i + 1) * cell, cell, cell, { rx: 0 }) + text(x0 + (j + 1.5) * cell, y0 + (i + 1.5) * cell + 9, String((row + column) % 4));
  }));
  body += outline(x0 - 4, y0 + (rowPicked + 1) * cell - 4, 5 * cell + 8, cell + 8, { dash: '10 6' });
  body += outline(x0 + (columnPicked + 1) * cell - 4, y0 - 4, cell + 8, 5 * cell + 8, { dash: '10 6' });
  body += ring(x0 + (columnPicked + 1.5) * cell, y0 + (rowPicked + 1.5) * cell, 24, { cls: 'tangent' });
  body += text(x0 + (columnPicked + 1.5) * cell, y0 - 16, 'column 3', { cls: 'small' });
  body += text(x0 - 12, y0 + (rowPicked + 1.5) * cell + 8, 'row 2', { cls: 'small', anchor: 'end' });
  body += text(260, 392, 'row 2, column 3: 2 + 3 \u2261 1 (mod 4)', { cls: 'tangent-t' });
  return frame('cayley-table', 'A Cayley table', 'The Cayley table of addition modulo 4. The elements 0, 1, 2 and 3 head the rows and the columns, in the same order, with a plus sign in the corner. Row 2 and column 3 are outlined with dashes, and the entry where they cross is circled: it is 1, because 2 plus 3 is 5, which is 1 modulo 4. Every element appears once in each row and once in each column.', body, { height: 410 });
}

function moduloClock() {
  const [cx, cy, r] = [260, 196, 118];
  const points = roundCircle(cx, cy, r, 7);
  let body = ring(cx, cy, r, { cls: 'guide' });
  points.forEach(([x, y], k) => {
    const [lx, ly] = [cx + (r + 34) * Math.sin((2 * Math.PI * k) / 7), cy - (r + 34) * Math.cos((2 * Math.PI * k) / 7)];
    body += dot(x, y, k === 5 || k === 2 ? 10 : 7, k === 2 ? 'pt-open' : 'pt') + text(lx, ly + 9, String(k), { cls: 'big' });
  });
  for (const k of [5, 6, 0, 1]) body += chordArrow(points[k], points[(k + 1) % 7], 16, { colour: 'strand', width: 4 });
  body += text(cx, cy - 6, 'start at 5,', { cls: 'small' }) + text(cx, cy + 22, 'count on 4', { cls: 'small' });
  body += text(cx, 380, '5 + 4 \u2261 2 (mod 7)', { cls: 'alt' });
  return frame('modulo', 'Arithmetic modulo 7 on a clock', 'A clock face with the seven numbers 0 to 6 round a circle, 0 at the top and going clockwise. Four arrows step on from 5 to 6, to 0, to 1 and to 2, which is circled. After 6 the count goes back to 0, so 5 plus 4 is 2 modulo 7.', body, { height: 400 });
}

function orderOfAnElement() {
  const spots = { 2: [260, 80], 4: [400, 270], 1: [120, 270] };
  let body = '';
  for (const [value, [x, y]] of Object.entries(spots)) body += box(x, y, 76, 62, value, { fill: value === '1' ? TINT : '', cls: 'big' });
  body += arrow(300, 112, 368, 232, { colour: 'strand' }) + arrow(358, 270, 162, 270, { colour: 'strand' }) + arrow(152, 232, 220, 112, { colour: 'strand' });
  body += text(372, 160, `${TIMES} 2`, { cls: 'alt', anchor: 'start' }) + text(260, 302, `${TIMES} 2`, { cls: 'alt' }) + text(148, 160, `${TIMES} 2`, { cls: 'alt', anchor: 'end' });
  body += text(260, 34, '2^1 = 2', { cls: 'small' }) + text(400, 330, '2^2 = 4', { cls: 'small' }) + text(120, 330, '2^3 \u2261 1', { cls: 'small' });
  body += text(260, 196, 'modulo 7', { cls: 'small' });
  body += text(260, 380, 'three steps back to 1: order 3', { cls: 'tangent-t' });
  return frame('order-of-an-element', 'The order of an element', 'The powers of 2 under multiplication modulo 7, drawn as a loop of three boxes. An arrow marked times 2 goes from 2 to 4, another from 4 to 1, and a third from 1 back to 2. The box for 1, the identity, is shaded. It takes three steps to reach the identity, so 2 has order 3.', body, { height: 400 });
}

function cyclicGroup() {
  const [cx, cy, r] = [260, 200, 128];
  const names = ['e', 'g', 'g^2', 'g^3', 'g^4', 'g^5'];
  const points = roundCircle(cx, cy, r, 6);
  let body = '';
  points.forEach(([x, y], k) => {
    const [lx, ly] = [cx + (r + 40) * Math.sin((Math.PI * k) / 3), cy - (r + 40) * Math.cos((Math.PI * k) / 3)];
    body += dot(x, y, 9, k === 0 ? 'pt-open' : 'pt') + text(lx, ly + 10, names[k], { cls: 'big alt' });
  });
  points.forEach((point, k) => { body += chordArrow(point, points[(k + 1) % 6], 18, { colour: 'ink', width: 3 }); });
  body += text(cx, cy - 4, 'each arrow:', { cls: 'small' }) + text(cx, cy + 24, `combine with g`, { cls: 'small' });
  return frame('cyclic-group', 'A cyclic group of order 6', 'Six dots round a circle, labelled e at the top and then g, g squared, g cubed, g to the 4 and g to the 5, going clockwise. An arrow goes from each dot to the next, meaning combine with g, and the arrow from g to the 5 leads back to e. Every element is a power of the one element g, the generator.', body, { height: 390 });
}

function symmetryOfAShape() {
  const [cx, cy, r] = [240, 212, 152];
  const corners = roundCircle(cx, cy, r, 3);
  let body = poly(corners, { cls: 'line', fill: TINT });
  body += seg(cx, cy - r - 30, cx, cy + r / 2 + 40, 'guide-dot');
  ['A', 'B', 'C'].forEach((name, k) => {
    const [x, y] = corners[k];
    body += text(x + (k === 0 ? 0 : k === 1 ? 24 : -24), y + (k === 0 ? -14 : 30), name, { cls: 'big' });
  });
  body += dot(cx, cy, 6, 'pt');
  body += arcArrow(cx, cy, 62, -Math.PI / 2 + 0.3, Math.PI / 6 + 0.1);
  body += text(505, cy - 92, 'turn 120 degrees', { cls: 'small alt', anchor: 'end' });
  body += text(cx + 12, cy + r / 2 + 40, 'mirror line', { cls: 'small', anchor: 'start' });
  return frame('symmetry-of-a-shape', 'Symmetries of an equilateral triangle', 'An equilateral triangle with corners A at the top, B at the bottom right and C at the bottom left, shaded. A dotted mirror line runs down through corner A and the middle of the opposite side: reflecting in it leaves the triangle looking the same. A curved arrow round the centre shows a turn by 120 degrees, which also leaves it looking the same. These moves are symmetries.', body, { height: 380 });
}

// ---------- Subgroups, Lagrange and isomorphism ----------

function subgroup() {
  let body = rect(16, 44, 488, 300, { rx: 22 }) + text(36, 32, 'G: addition modulo 12', { anchor: 'start' });
  body += rect(46, 76, 150, 248, { rx: 60, fill: TINT }) + text(121, 116, 'H', { cls: 'big alt' });
  [0, 4, 8].forEach((value, k) => { body += text(121, 180 + k * 50, String(value), { cls: 'big' }); });
  const others = [1, 2, 3, 5, 6, 7, 9, 10, 11];
  others.forEach((value, k) => { body += text(270 + (k % 3) * 80, 130 + Math.floor(k / 3) * 80, String(value), { cls: 'big' }); });
  body += text(260, 380, 'H: 0, 4, 8 is a group on its own', { cls: 'small alt' });
  return frame('subgroup', 'A subgroup inside a group', 'A large rounded box labelled G, addition modulo 12, holds the twelve numbers 0 to 11. Inside it, a shaded oval labelled H holds 0, 4 and 8. H is a subgroup: it contains the identity 0, the sum of any two of its numbers is again one of them, modulo 12, and 4 and 8 are inverses of each other.', body, { height: 400 });
}

function leftCoset() {
  const groups = [['0 + H', '0', '3'], ['1 + H', '1', '4'], ['2 + H', '2', '5']];
  let body = rect(14, 40, 492, 290, { rx: 18 }) + text(30, 28, 'G: addition modulo 6, H = 0, 3', { anchor: 'start', cls: 'small' });
  groups.forEach(([name, a, b], k) => {
    const x = 40 + k * 152;
    body += rect(x, 66, 136, 240, { rx: 14, fill: k === 0 ? TINT : '' }) + text(x + 68, 104, name, { cls: 'alt' });
    body += text(x + 68, 180, a, { cls: 'big' }) + text(x + 68, 250, b, { cls: 'big' });
  });
  body += text(260, 370, 'three cosets, each the size of H', { cls: 'small' });
  return frame('left-coset', 'The cosets of a subgroup', 'A rounded box labelled G, addition modulo 6, with H the subgroup 0 and 3. It is split into three boxes of the same size with no overlap. The first, shaded, is 0 plus H, holding 0 and 3, which is H itself. The second is 1 plus H, holding 1 and 4. The third is 2 plus H, holding 2 and 5. Every element of G is in exactly one coset.', body, { height: 390 });
}

function isomorphism() {
  const left = ['0', '1', '2', '3'];
  const right = ['1', 'i', '-1', '-i'];
  let body = rect(40, 60, 140, 280, { rx: 50, fill: TINT }) + rect(340, 60, 140, 280, { rx: 50, fill: TINT });
  body += text(110, 40, 'addition mod 4', { cls: 'small' }) + text(410, 40, 'multiplication', { cls: 'small' });
  left.forEach((value, k) => {
    const y = 110 + k * 62;
    body += text(110, y + 10, value, { cls: 'big' }) + text(410, y + 10, right[k], { cls: 'big alt' });
    body += arrow(150, y, 362, y, { colour: 'ink', width: 3 });
  });
  body += text(260, 382, 'k goes to i^k', { cls: 'tangent-t' });
  return frame('isomorphism', 'An isomorphism between two groups', 'Two shaded ovals. The left one, addition modulo 4, holds 0, 1, 2 and 3. The right one, multiplication, holds 1, i, minus 1 and minus i. Arrows pair 0 with 1, 1 with i, 2 with minus 1 and 3 with minus i: each k goes to i to the power k. The pairing is one to one, and adding powers matches multiplying them, so the two groups have the same structure.', body, { height: 400 });
}

function kleinFourGroup() {
  const [cx, cy] = [260, 196];
  let body = rect(cx - 150, cy - 90, 300, 180, { rx: 0, fill: TINT });
  body += seg(cx - 200, cy, cx + 200, cy, 'guide-dot') + seg(cx, cy - 135, cx, cy + 135, 'guide-dot');
  body += dot(cx, cy, 9, 'pt');
  body += text(cx + 18, cy - 16, 'half turn', { cls: 'small', anchor: 'start' });
  body += text(cx + 12, cy - 140, 'mirror', { cls: 'small', anchor: 'start' }) + text(cx + 158, cy - 12, 'mirror', { cls: 'small', anchor: 'start' });
  body += text(cx, 370, 'each move done twice is "do nothing"', { cls: 'small alt' });
  return frame('klein-four-group', 'The symmetries of a rectangle', 'A shaded rectangle, wider than it is tall. A dotted mirror line runs across it through the middle, and another runs down it through the middle. A dot at the centre marks the half turn. With "do nothing" these make four symmetries, and doing any one of them twice gets back to "do nothing", so every element other than the identity has order 2.', body, { height: 390 });
}

// ---------- Divisibility ----------

function divisionAlgorithm() {
  const [x0, x1, y] = [36, 484, 230];
  const X = (v) => x0 + (v / 48) * (x1 - x0);
  let body = seg(x0 - 10, y, x1 + 10, y, 'axis');
  for (let v = 0; v <= 42; v += 6) body += seg(X(v), y - 9, X(v), y + 9, 'tick') + text(X(v), y + 36, String(v), { cls: 'small' });
  body += seg(X(47), y - 9, X(47), y + 9, 'tick') + text(X(47), y + 36, '47', { cls: 'small alt' });
  for (let v = 0; v < 42; v += 6) body += `<path class="curve" d="M${round(X(v))},${y - 4} Q${round(X(v + 3))},${y - 70} ${round(X(v + 6))},${y - 4}"/>`;
  body += `<line x1="${round(X(42))}" y1="${y - 26}" x2="${round(X(47))}" y2="${y - 26}" style="stroke:var(--c-oops);stroke-width:6"/>`;
  body += text(X(44.5), y - 40, '5', { cls: 'tangent-t' });
  body += text(X(21), y - 84, '7 jumps of 6', { cls: 'alt' });
  body += text(260, 52, `47 = 6 ${TIMES} 7 + 5`, { cls: 'big' });
  body += text(260, y + 84, 'remainder 5, less than 6', { cls: 'small tangent-t' });
  return frame('division-algorithm', 'The division algorithm', 'A number line from 0 to 48 with marks at 0, 6, 12 and so on up to 42, and at 47. Seven curved jumps of 6 go from 0 to 42. A short red bar from 42 to 47, labelled 5, is what is left over. So 47 equals 6 times 7 plus 5: the quotient is 7 and the remainder is 5, which is less than 6.', body, { height: 340 });
}

function euclidsAlgorithm() {
  const scale = 1.4;
  const [x0, y0] = [62, 46];
  const s = (v) => v * scale;
  let body = rect(x0, y0, s(252), s(198), { rx: 0 });
  body += rect(x0, y0, s(198), s(198), { rx: 0 }) + text(x0 + s(99), y0 + s(99) + 10, '198', { cls: 'big' });
  for (let k = 0; k < 3; k++) body += rect(x0 + s(198), y0 + k * s(54), s(54), s(54), { rx: 0 }) + text(x0 + s(225), y0 + k * s(54) + s(27) + 8, '54');
  const yr = y0 + s(162);
  body += rect(x0 + s(198), yr, s(36), s(36), { rx: 0 }) + text(x0 + s(216), yr + s(18) + 8, '36', { cls: 'small' });
  body += rect(x0 + s(234), yr, s(18), s(18), { rx: 0, fill: SOLID }) + rect(x0 + s(234), yr + s(18), s(18), s(18), { rx: 0, fill: SOLID });
  body += text(x0 + s(126), y0 - 14, '252', { cls: 'alt' }) + text(x0 - 10, y0 + s(99) + 8, '198', { cls: 'alt', anchor: 'end' });
  body += text(x0 + s(252) + 10, yr - 26, 'smallest', { cls: 'small', anchor: 'start' }) + text(x0 + s(252) + 10, yr - 2, 'squares:', { cls: 'small', anchor: 'start' });
  body += text(x0 + s(252) + 10, yr + 34, '18', { cls: 'big tangent-t', anchor: 'start' });
  body += text(260, 352, 'HCF of 252 and 198 is 18', { cls: 'small' });
  return frame('euclids-algorithm', 'Euclid\'s algorithm as squares in a rectangle', 'A rectangle 252 wide and 198 tall is filled with squares, largest first. One square of side 198 leaves a strip 54 wide. Three squares of side 54 fill most of that strip and leave a piece 54 by 36. One square of side 36 leaves a piece 18 by 36, which two solid squares of side 18 fill exactly. These are the steps of Euclid\'s algorithm, and the side of the last squares, 18, is the highest common factor.', body, { height: 370 });
}

function linearDiophantine() {
  const p = equal({ xmin: -7.5, xmax: 10.5, cy: 0.5, xstep: 1, ystep: 1, height: 380, ticks: false });
  p.straight(-0.4, 0.6, { cls: 'curve' });
  const solutions = [[-6, 3], [-1, 1], [4, -1], [9, -3]];
  for (const [x, y] of solutions) p.point(x, y, { label: '' });
  p.text(-1, 1, '(-1, 1)', { dx: -10, dy: -16, anchor: 'end', cls: 'small' });
  p.text(4, -1, '(4, -1)', { dx: 6, dy: 34, anchor: 'start', cls: 'small' });
  p.text(1.2, 3.6, '6x + 15y = 9', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('linear-diophantine-equation', 'Whole-number solutions on a straight line', 'The straight line 6x plus 15y equals 9 drawn on a square grid, falling from left to right. It passes through grid crossings, where both x and y are whole numbers, only every 5 steps across: dots mark minus 6, 3 and minus 1, 1 and 4, minus 1 and 9, minus 3. These are whole-number solutions. Between them the line crosses no grid crossing.'));
}

// ---------- Congruences ----------

function chineseRemainder() {
  const [x0, y0, w, h] = [168, 106, 82, 68];
  let body = text(x0 + 2 * w, 44, 'remainder modulo 4', { cls: 'alt' });
  body += text(64, y0 + 1.5 * h - 8, 'remainder', { cls: 'small alt' }) + text(64, y0 + 1.5 * h + 18, 'modulo 3', { cls: 'small alt' });
  for (let c = 0; c < 4; c++) body += text(x0 + (c + 0.5) * w, y0 - 16, String(c), { cls: 'alt' });
  for (let r = 0; r < 3; r++) body += text(x0 - 20, y0 + (r + 0.5) * h + 9, String(r), { cls: 'alt' });
  for (let n = 0; n < 12; n++) {
    const [r, c] = [n % 3, n % 4];
    body += rect(x0 + c * w, y0 + r * h, w, h, { rx: 0, fill: n === 5 ? TINT : '' }) + text(x0 + (c + 0.5) * w, y0 + (r + 0.5) * h + 9, String(n), { cls: n === 5 ? 'big' : '' });
  }
  body += ring(x0 + 1.5 * w, y0 + 2.5 * h, 26, { cls: 'tangent' });
  body += text(260, 350, 'each of 0 to 11 has its own cell', { cls: 'small' });
  return frame('chinese-remainder-theorem', 'The Chinese remainder theorem for moduli 3 and 4', 'A grid of 3 rows and 4 columns. The rows are the remainders 0, 1 and 2 on division by 3, and the columns are the remainders 0, 1, 2 and 3 on division by 4. Each of the numbers 0 to 11 sits in the cell given by its two remainders, and every cell holds exactly one number. The number 5, in row 2 and column 1, is circled.', body, { height: 370 });
}

// ---------- Counting ----------

function multiplicationPrinciple() {
  const root = [44, 216];
  const firsts = [['A', 100], ['B', 216], ['C', 332]];
  let body = dot(root[0], root[1], 8, 'pt');
  for (const [name, y] of firsts) {
    body += seg(root[0], root[1], 190, y, 'line') + box(212, y, 44, 40, name, { fill: TINT });
    for (const [second, dy] of [['1', -30], ['2', 30]]) body += seg(234, y, 330, y + dy, 'line') + text(342, y + dy + 8, `${name}${second}`, { anchor: 'start' });
  }
  body += text(212, 34, '3 ways', { cls: 'small alt' }) + text(340, 34, '2 ways each', { cls: 'small alt' });
  body += text(462, 200, `3 ${TIMES} 2`, { cls: 'big' }) + text(462, 240, '= 6', { cls: 'big' });
  return frame('multiplication-principle', 'The multiplication principle as a tree', 'A tree diagram. From a starting dot, three branches lead to A, B and C, the 3 ways of making the first choice. From each of these, two branches lead to the second choice, 1 or 2, giving the six outcomes A1, A2, B1, B2, C1 and C2. Beside the tree: 3 times 2 equals 6.', body, { height: 390 });
}

function circularArrangement() {
  const names = ['A', 'B', 'C', 'D', 'E'];
  const table = (cx, cy, start) => {
    let s = ring(cx, cy, 52, { cls: 'line', fill: TINT });
    roundCircle(cx, cy, 86, 5).forEach(([x, y], k) => { s += box(x, y, 40, 40, names[(k + start) % 5]); });
    return s;
  };
  let body = table(118, 180, 0) + table(402, 180, 4);
  body += arrow(232, 180, 288, 180, { colour: 'strand' });
  body += text(260, 34, 'turned round one seat', { cls: 'small' });
  body += text(260, 340, 'same neighbours: the same arrangement', { cls: 'small alt' });
  return frame('circular-arrangement', 'A circular arrangement turned round', 'Two round tables, each with five people A, B, C, D and E in seats round it. On the left, A is at the top, then B, C, D and E going clockwise. On the right, everyone has moved one seat clockwise, so E is at the top, then A, B, C and D. An arrow joins them. Everyone has the same neighbours, so it is the same circular arrangement.', body, { height: 360 });
}

function inclusionExclusion() {
  let body = rect(16, 40, 488, 290, { rx: 14 }) + text(30, 30, '30 students', { cls: 'small', anchor: 'start' });
  body += ring(205, 190, 108, { cls: 'line' }) + `<circle class="line" cx="315" cy="190" r="108" style="fill:none;stroke-dasharray:12 7"/>`;
  body += text(96, 72, 'French 18', { cls: 'small alt' }) + text(424, 72, 'Spanish 14', { cls: 'small alt' });
  body += text(150, 200, '13', { cls: 'big' }) + text(260, 200, '5', { cls: 'big tangent-t' }) + text(370, 200, '9', { cls: 'big' });
  body += text(470, 310, '3', { cls: 'big' });
  body += text(260, 370, 'at least one: 18 + 14 - 5 = 27', { cls: 'small' });
  return frame('inclusion-exclusion', 'Inclusion and exclusion with two overlapping sets', 'A box of 30 students with two overlapping circles: French, 18 students, drawn solid, and Spanish, 14 students, drawn dashed. The overlap holds 5 who study both. French only holds 13, Spanish only holds 9, and 3 are outside both circles. Adding 18 and 14 counts the 5 twice, so the number studying at least one is 18 plus 14 minus 5, which is 27.', body, { height: 390 });
}

function starsAndBars() {
  const symbols = ['s', 's', 'b', 's', 's', 's', 's', 'b', 's'];
  const step = 52;
  const x0 = 52;
  const y = 170;
  let body = text(260, 50, '7 sweets and 2 bars: 9 places', { cls: 'small' });
  symbols.forEach((kind, k) => {
    const x = x0 + k * step;
    body += kind === 's' ? ring(x, y, 17, { cls: 'line', fill: SOLID }) : `<line class="line" x1="${x}" y1="${y - 48}" x2="${x}" y2="${y + 48}" style="stroke-width:7"/>`;
  });
  const shares = [[0, 1, '2'], [3, 6, '4'], [8, 8, '1']];
  shares.forEach(([from, to, count], k) => {
    const [xa, xb] = [x0 + from * step - 20, x0 + to * step + 20];
    body += seg(xa, y + 62, xb, y + 62, 'line') + seg(xa, y + 52, xa, y + 62, 'line') + seg(xb, y + 52, xb, y + 62, 'line');
    body += text((xa + xb) / 2, y + 96, count, { cls: 'big alt' }) + text((xa + xb) / 2, y + 128, `child ${k + 1}`, { cls: 'small' });
  });
  return frame('stars-and-bars', 'Stars and bars', 'A row of nine places: two filled circles, a bar, four filled circles, a bar, and one filled circle. The circles are 7 identical sweets and the two bars cut the row into three shares. Under the row, the shares are labelled 2 for child 1, 4 for child 2 and 1 for child 3. Each way of choosing which 2 of the 9 places hold bars gives a different sharing.', body, { height: 340 });
}

// ---------- Recurrence relations ----------

function recurrenceFixedPoint() {
  const [x0, x1, y] = [40, 480, 190];
  const X = (v) => x0 + (v / 12.5) * (x1 - x0);
  const terms = [0, 6, 9, 10.5, 11.25];
  let body = seg(x0 - 12, y, x1 + 14, y, 'axis');
  for (let v = 0; v <= 12; v += 3) body += seg(X(v), y - 8, X(v), y + 8, 'tick');
  terms.forEach((v, k) => {
    body += dot(X(v), y, 8, 'pt');
    if (k < 4) body += text(X(v), y + 40, `u_${k + 1}`, { cls: k < 3 ? '' : 'small' });
  });
  body += text(X(11.25) + 2, y + 72, 'u_5', { cls: 'small' });
  terms.slice(0, -1).forEach((v, k) => {
    const [xa, xb] = [X(v), X(terms[k + 1])];
    body += `<path class="curve" d="M${round(xa)},${y - 12} Q${round((xa + xb) / 2)},${y - 12 - Math.max(18, (xb - xa) * 0.5)} ${round(xb)},${y - 12}"/>`;
  });
  body += ring(X(12), y, 13, { cls: 'tangent' }) + text(X(12), y - 50, 'L = 12', { cls: 'tangent-t' });
  body += text(40, 48, 'u_(n+1) = 0.5u_n + 6, u_1 = 0', { anchor: 'start' });
  body += text(260, 312, 'each gap from 12 is half the one before', { cls: 'small' });
  return frame('recurrence-fixed-point', 'Terms closing in on a fixed point', 'A number line from 0 to about 12.5. Dots mark the terms u 1 equals 0, u 2 equals 6, u 3 equals 9, u 4 equals 10.5 and u 5 equals 11.25 of the rule u n plus 1 equals 0.5 u n plus 6, joined by arcs that get shorter each time. The number 12 is circled and labelled L equals 12, the fixed point. Each term is half as far from 12 as the term before, so the terms close in on 12.', body, { height: 330 });
}

// ---------- Surfaces and partial differentiation ----------

/** The oblique view used for the surfaces: x runs down to the left, y to the right, z up. */
const view = ({ cx = 260, cy = 262, xy = 82, z = 46 } = {}) => (x, y, h) => [cx - 0.62 * xy * x + xy * 1.1 * y, cy + 0.42 * xy * x - 0.12 * xy * y - z * h];

const points = (list) => list.map(([x, y]) => `${round(x)},${round(y)}`).join(' ');
const polyline = (list, style = 'stroke:var(--ink-soft);stroke-width:2') => `<polyline class="line" points="${points(list)}" style="fill:none;${style}"/>`;

/** A wireframe of z = f(x, y) over the square from -half to half in x and y. */
function wireframe(P, f, { half = 1.5, lines = 7, samples = 30 } = {}) {
  let s = '';
  for (let i = 0; i < lines; i++) {
    const c = -half + (2 * half * i) / (lines - 1);
    const alongY = [];
    const alongX = [];
    for (let j = 0; j <= samples; j++) {
      const t = -half + (2 * half * j) / samples;
      alongY.push(P(c, t, f(c, t)));
      alongX.push(P(t, c, f(t, c)));
    }
    s += polyline(alongY) + polyline(alongX);
  }
  return s;
}

/** Axes from the origin of the base plane, each with its letter. */
function axes3d(P, { x = 2, y = 2.3, z = 3.8 } = {}) {
  const [o, ex, ey, ez] = [P(0, 0, 0), P(x, 0, 0), P(0, y, 0), P(0, 0, z)];
  return arrow(o[0], o[1], ex[0], ex[1], { width: 2.5 }) + arrow(o[0], o[1], ey[0], ey[1], { width: 2.5 }) + arrow(o[0], o[1], ez[0], ez[1], { width: 2.5 })
    + text(ex[0] - 14, ex[1] + 18, 'x', { cls: 'alt' }) + text(ey[0] + 16, ey[1] + 8, 'y', { cls: 'alt' }) + text(ez[0] + 16, ez[1] + 6, 'z', { cls: 'alt' });
}

/** Text with an outline in the paper colour, so a mesh line behind it never makes it hard to read. */
const haloText = (x, y, t, o) => text(x, y, t, o).replace('<text ', '<text style="paint-order:stroke;stroke:var(--paper,#f8f5ee);stroke-width:7px;stroke-linejoin:round" ');

const gentleBowl = (x, y) => 1 + 0.5 * (x * x + y * y);

function functionOfTwoVariables() {
  const P = view({ cy: 290 });
  const half = 1.5;
  const base = [P(-half, -half, 0), P(-half, half, 0), P(half, half, 0), P(half, -half, 0)];
  let body = poly(base, { cls: 'guide', fill: TINT }) + axes3d(P) + wireframe(P, gentleBowl);
  const [px, py] = [1, 1];
  const foot = P(px, py, 0);
  const top = P(px, py, gentleBowl(px, py));
  body += seg(foot[0], foot[1], top[0], top[1], 'curve') + dot(foot[0], foot[1], 8, 'pt') + dot(top[0], top[1], 8, 'pt');
  body += haloText(foot[0] + 14, foot[1] + 30, '(x, y)', { anchor: 'start' });
  body += haloText(top[0] + 16, top[1] - 4, 'height z = f(x, y)', { anchor: 'start', cls: 'small alt' });
  return frame('function-of-two-variables', 'A function of two variables drawn as a surface', 'A shaded square of the flat x y plane, seen at a slant, with x, y and z axes. Above it a curved mesh, shaped like a shallow bowl, is the surface z equals f of x and y. A dot on the flat square marks a point x, y, and a vertical line rises from it to a dot on the surface. The length of that line is the height z equals f of x and y.', body, { height: 390 });
}

function sectionOfASurface() {
  const P = view({ cy: 290 });
  const b = 0.75;
  let body = axes3d(P) + wireframe(P, gentleBowl);
  const corners = [P(-1.5, b, 0), P(1.5, b, 0), P(1.5, b, 3.6), P(-1.5, b, 3.6)];
  body += poly(corners, { cls: 'guide', fill: 'none' });
  const section = [];
  for (let j = 0; j <= 40; j++) {
    const x = -1.5 + (3 * j) / 40;
    section.push(P(x, b, gentleBowl(x, b)));
  }
  body += polyline(section, 'stroke:var(--strand,var(--navy));stroke-width:6');
  const label = P(-1.5, b, 3.6);
  body += haloText(508, label[1] - 12, 'plane y = b', { cls: 'small', anchor: 'end' });
  const end = section[section.length - 1];
  body += haloText(end[0] - 14, end[1] + 40, 'section', { cls: 'alt', anchor: 'end' });
  return frame('section-of-a-surface', 'A section of a surface', 'A bowl-shaped surface drawn as a mesh above x, y and z axes, seen at a slant. A dashed upright rectangle is the plane y equals b, which cuts through the surface. The curve where the plane meets the surface is drawn thick: it is the section. Along it only x changes, so it is an ordinary curve.', body, { height: 390 });
}

function partialDerivative() {
  const p = graph({ xmin: -3, xmax: 3.5, ymin: -1, ymax: 5, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'z', height: 370, xtickFormat: (x) => (Math.abs(x) === 3 ? '' : String(x)), ytickFormat: unlabelledMinusOne });
  const section = (x) => 3.5 - (x * x) / 2;
  p.curve(section, { from: -2.9, to: 3.1 });
  p.line(-0.6, 4.6, 3.2, 0.8, { cls: 'tangent' });
  p.point(1, 3, { label: '' });
  p.text(-2.9, 4.4, 'y held at 1', { anchor: 'start', cls: 'small' });
  p.text(2.1, 2.6, 'gradient f_x', { anchor: 'start', cls: 'tangent-t', dx: -16 });
  return p.svg(opts('partial-derivative', 'A partial derivative as the gradient of a section', 'A graph of z against x for the surface z equals 4 minus half x squared minus half y squared, with y held at 1. The section is an upside-down U-shaped curve. A red tangent line touches it at the dot where x is 1, labelled gradient f x. The gradient of that tangent is the partial derivative with respect to x at that point.'));
}

function contourLine() {
  const p = equal({ xmin: -4.2, xmax: 4.6, cy: 0, ticks: false, grid: false, height: 380 });
  [2, 4, 6, 8].forEach((height, k) => {
    const r = Math.sqrt(height);
    p.parametric((t) => r * Math.cos(t), (t) => r * Math.sin(t), 0, 2 * Math.PI);
    // labels alternate above and below the x-axis, where each circle crosses it, so neighbours never touch
    p.text(r, 0, String(height), { cls: 'small', dx: 2, dy: k % 2 === 0 ? -12 : 30 });
  });
  p.note(508, p.Y(-2.9), 'closer together:', { cls: 'small alt', anchor: 'end' });
  p.note(508, p.Y(-2.9) + 30, 'steeper', { cls: 'small alt', anchor: 'end' });
  return p.svg(opts('contour-line', 'Contour lines of a bowl', 'Four circles centred on the origin of the x y plane, labelled 2, 4, 6 and 8 from the inside out. They are the contour lines of z equals x squared plus y squared: each joins the points where z has that value. The circles get closer together going outwards, where the surface is steeper.'));
}

function saddlePoint() {
  // z = xy, drawn on axes along its two diagonals: u along the line y = x and v along the line y = -x, where
  // x = (u - v)/sqrt(2) and y = (u + v)/sqrt(2), so xy = (u^2 - v^2)/2. The view's first direction (down to the left) is v and
  // its second (to the right) is u.
  const P = view({ cy: 230, z: 70 });
  const f = (v, u) => (u * u - v * v) / 2;
  let body = wireframe(P, f);
  const up = [];
  const down = [];
  for (let j = 0; j <= 40; j++) {
    const t = -1.5 + (3 * j) / 40;
    up.push(P(0, t, f(0, t)));
    down.push(P(t, 0, f(t, 0)));
  }
  body += polyline(up, 'stroke:var(--strand,var(--navy));stroke-width:6') + polyline(down, 'stroke:var(--c-oops);stroke-width:5;stroke-dasharray:12 7');
  const o = P(0, 0, 0);
  const zTop = P(0, 0, 2.1);
  body += arrow(o[0], o[1], zTop[0], zTop[1], { width: 2.5 }) + text(zTop[0] + 16, zTop[1] + 6, 'z', { cls: 'alt' });
  body += dot(o[0], o[1], 10, 'pt');
  const upEnd = up[up.length - 1];
  const downEnd = down[down.length - 1];
  body += haloText(upEnd[0] - 4, upEnd[1] - 16, 'along y = x: rises', { cls: 'small alt', anchor: 'end' });
  body += haloText(downEnd[0] + 18, downEnd[1] + 8, 'along y = -x: falls', { cls: 'small tangent-t', anchor: 'start' });
  body += haloText(o[0] + 16, o[1] - 22, 'saddle point', { cls: 'small', anchor: 'start' });
  return frame('saddle-point', 'A saddle point', 'The surface z equals x y drawn as a mesh, seen at a slant, shaped like a horse\'s saddle. A solid thick curve along the line y equals x rises on both sides of the origin. A dashed red curve along the line y equals minus x falls on both sides. A dot at the origin, where they cross, is the saddle point: lowest along one curve and highest along the other.', body, { height: 380 });
}

function tangentPlane() {
  const P = view({ cy: 290 });
  let body = axes3d(P) + wireframe(P, gentleBowl);
  // the point is on the far side of the bowl, where the tangent plane faces the viewer; for this bowl f_x = x and f_y = y
  const [a, b] = [-0.9, 0.4];
  const [h, fx, fy] = [gentleBowl(a, b), a, b];
  const plane = (x, y) => h + fx * (x - a) + fy * (y - b);
  const d = 0.6;
  const corners = [[a - d, b - d], [a - d, b + d], [a + d, b + d], [a + d, b - d]].map(([x, y]) => P(x, y, plane(x, y)));
  body += `<polygon class="line" points="${points(corners)}" style="fill:${TINT};fill-opacity:0.85;stroke:var(--strand,var(--navy));stroke-width:3.5"/>`;
  const touch = P(a, b, h);
  body += dot(touch[0], touch[1], 9, 'pt');
  const lowest = corners.reduce((best, corner) => (corner[1] > best[1] ? corner : best));
  body += haloText(lowest[0], lowest[1] + 30, 'tangent plane', { cls: 'small alt' });
  return frame('tangent-plane', 'A tangent plane', 'A bowl-shaped surface drawn as a mesh above x, y and z axes, seen at a slant. A flat shaded piece of a plane, outlined, touches the surface at one point, marked with a dot. It is the tangent plane: at the dot it has the same height as the surface and the same slopes in the x and y directions.', body, { height: 390 });
}

export const FIGS = {
  'cayley-table': cayleyTable(),
  modulo: moduloClock(),
  'order-of-an-element': orderOfAnElement(),
  'cyclic-group': cyclicGroup(),
  'symmetry-of-a-shape': symmetryOfAShape(),
  subgroup: subgroup(),
  'left-coset': leftCoset(),
  isomorphism: isomorphism(),
  'klein-four-group': kleinFourGroup(),
  'division-algorithm': divisionAlgorithm(),
  'euclids-algorithm': euclidsAlgorithm(),
  'linear-diophantine-equation': linearDiophantine(),
  'chinese-remainder-theorem': chineseRemainder(),
  'multiplication-principle': multiplicationPrinciple(),
  'circular-arrangement': circularArrangement(),
  'inclusion-exclusion': inclusionExclusion(),
  'stars-and-bars': starsAndBars(),
  'recurrence-fixed-point': recurrenceFixedPoint(),
  'function-of-two-variables': functionOfTwoVariables(),
  'section-of-a-surface': sectionOfASurface(),
  'partial-derivative': partialDerivative(),
  'contour-line': contourLine(),
  'saddle-point': saddlePoint(),
  'tangent-plane': tangentPlane(),
};
