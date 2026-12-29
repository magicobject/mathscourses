// Pictures for the Matrices strand of the Further Pure glossary (hover pop-up and glossary page): { '<term id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/matrices.mjs. Transformations are drawn on a plane with the same scale on both axes
// (equal() from the A-level helpers), so a square looks square and a turn looks like a turn; the matrices themselves (grids of
// entries) and the end-on views of three planes are drawn in pixel coordinates (y measured down). Styled by book-alevel.css.
// docs/glossary-structure.md, section "Diagrams".
import { frame, equal, opts, text, seg, rect, poly, arrow, garrow, dot, ring, TINT } from '../../alevel/term-figures/draw.mjs';
import { withoutOriginLabel, unlabelledMinusOne } from './tick-labels.mjs';

const MINUS = '\u2212';
const TIMES = '\u00d7';
const THETA = '\u03b8';
const LAMBDA = '\u03bb';
const PRIME = '\u2032';
const RAD = Math.PI / 180;
const f = (n) => (Math.round(n * 100) / 100).toString();

// ---------- helpers ----------

/**
 * A matrix drawn in pixels: `entries` is a list of rows of strings, the top left of the grid is (x, y), each cell is cw by ch.
 * Returns the shapes and the centre of each cell, so a picture can mark a row, a column or an entry.
 */
function grid(x, y, entries, { cw = 64, ch = 52, cls = '', bars = false } = {}) {
  const rows = entries.length;
  const cols = entries[0].length;
  const w = cols * cw;
  const h = rows * ch;
  // Square brackets for a matrix; plain straight bars for a determinant.
  const bracket = (bx, dir) => seg(bx, y - 6, bx, y + h + 6) + (bars ? '' : seg(bx, y - 6, bx + dir * 12, y - 6) + seg(bx, y + h + 6, bx + dir * 12, y + h + 6));
  let svg = bracket(x - 6, 1) + bracket(x + w + 6, -1);
  entries.forEach((row, i) => row.forEach((entry, j) => { svg += text(x + (j + 0.5) * cw, y + (i + 0.5) * ch + 9, entry, { cls }); }));
  return {
    svg,
    cx: (j) => x + (j + 0.5) * cw,
    cy: (i) => y + (i + 0.5) * ch,
    cell: (i, j, o = {}) => rect(x + j * cw + 4, y + i * ch + 4, cw - 8, ch - 8, o),
    row: (i, o = {}) => rect(x + 2, y + i * ch + 3, w - 4, ch - 6, o),
    col: (j, o = {}) => rect(x + j * cw + 3, y + 2, cw - 6, h - 4, o),
    left: x,
    right: x + w,
    top: y,
    bottom: y + h,
  };
}

/** A tinted box behind part of a grid (drawn before the grid so the numbers stay on top). */
const TINTED = { fill: TINT };

/** A box from grid().row/col/cell turned into a thick strand-coloured outline with no fill (drawn after the grid). */
const outline = (box) => box.replace('class="box"', 'class="curve" style="fill:none"');

/** A shape given in graph coordinates, as a polygon. */
const shape = (p, points, cls, fill = 'none') => p.raw(poly(points.map(([x, y]) => [p.X(x), p.Y(y)]), { cls, fill }));

/** An arc in pixels about (cx, cy) from angle a0 to a1 (degrees, measured anticlockwise on the page), with an arrowhead at the end. */
function arcArrow(cx, cy, r, a0, a1) {
  const at = (a) => [cx + r * Math.cos(a * RAD), cy - r * Math.sin(a * RAD)];
  const sweep = a1 > a0 ? 0 : 1;
  const step = a1 > a0 ? -42 : 42; // the last part of the turn is the arrow (a chord about as long as an arrowhead)
  const [sx, sy] = at(a0);
  const [mx, my] = at(a1 + step);
  const [ex, ey] = at(a1);
  const large = Math.abs(a1 + step - a0) > 180 ? 1 : 0;
  return `<path class="line" style="fill:none;stroke-width:3" d="M${f(sx)} ${f(sy)} A${r} ${r} 0 ${large} ${sweep} ${f(mx)} ${f(my)}"/>` + arrow(mx, my, ex, ey, { width: 3 });
}

// ---------- matrices as grids ----------

function matrixOrder() {
  const g = grid(130, 110, [['1', '4', '0'], ['-2', '3', '5']], { cw: 120, ch: 60 });
  let body = g.svg;
  [0, 1].forEach((i) => { body += text(g.left - 30, g.cy(i) + 8, `row ${i + 1}`, { cls: 'small alt', anchor: 'end' }); });
  [0, 1, 2].forEach((j) => { body += text(g.cx(j), g.top - 26, `column ${j + 1}`, { cls: 'small alt' }); });
  body += text(260, 296, `2 rows, 3 columns: order 2 ${TIMES} 3`, { cls: 'big' });
  return frame('matrix-order', 'The order of a matrix', 'A matrix with two rows and three columns. Its rows, running across, are labelled row 1 and row 2, and its columns, running down, are labelled column 1, column 2 and column 3. Underneath: 2 rows, 3 columns, so the order is 2 by 3, rows first.', body);
}

function matrixEntry() {
  const g = grid(200, 80, [['2', '0', '5'], ['-1', '4', '9'], ['6', '3', '-7']], { cw: 80, ch: 60 });
  let body = g.cell(1, 2, TINTED) + g.svg + outline(g.cell(1, 2));
  body += arrow(80, g.cy(1), g.left - 16, g.cy(1), { colour: 'strand', width: 3 }) + text(70, g.cy(1) + 8, 'row 2', { cls: 'alt', anchor: 'end' });
  body += arrow(g.cx(2), 30, g.cx(2), g.top - 12, { colour: 'strand', width: 3 }) + text(g.cx(2) - 18, 40, 'column 3', { cls: 'alt', anchor: 'end' });
  body += text(260, 318, 'the entry in row 2, column 3 is 9', { cls: '' });
  return frame('matrix-entry', 'An entry of a matrix', 'A 3 by 3 matrix of numbers. An arrow from the left points along row 2, and an arrow from above points down column 3. The entry where they meet, 9, is boxed: it is the entry in row 2, column 3. The row is always given first.', body);
}

function leadingDiagonal() {
  const g = grid(170, 60, [['4', '1', '0'], ['2', '7', '3'], ['5', '6', '9']], { cw: 80, ch: 64 });
  let body = g.cell(0, 0, TINTED) + g.cell(1, 1, TINTED) + g.cell(2, 2, TINTED) + g.svg;
  body += arrow(g.left - 50, g.top - 26, g.left - 8, g.top + 2, { colour: 'strand', width: 3 }) + arrow(g.right + 8, g.bottom - 2, g.right + 50, g.bottom + 26, { colour: 'strand', width: 3 });
  body += text(g.left - 50, g.top - 34, 'top left', { cls: 'small', anchor: 'middle' }) + text(g.right + 30, g.bottom + 56, 'bottom right', { cls: 'small', anchor: 'middle' });
  body += text(260, 356, 'leading diagonal: 4, 7, 9', { cls: 'alt' });
  return frame('leading-diagonal', 'The leading diagonal', 'A 3 by 3 matrix with the entries 4, 7 and 9 shaded. They run in a line from the top left corner to the bottom right corner, marked with arrows. These three entries are the leading diagonal.', body, { height: 376 });
}

function matrixMultiplication() {
  const a = grid(34, 120, [['1', '2'], ['3', '4']], { cw: 52, ch: 56 });
  const b = grid(190, 120, [['5', '6'], ['7', '8']], { cw: 52, ch: 56 });
  const c = grid(360, 120, [['19', '22'], ['43', '50']], { cw: 66, ch: 56 });
  let body = a.row(0, TINTED) + b.col(1, TINTED) + c.cell(0, 1, TINTED);
  body += a.svg + b.svg + c.svg + text(327, a.bottom - 46, '=', { cls: 'big' });
  body += outline(a.row(0)) + outline(b.col(1)) + outline(c.cell(0, 1));
  body += text(a.cx(0) + 26, 84, 'row 1', { cls: 'small alt' }) + text(b.cx(1), 84, 'column 2', { cls: 'small alt' }) + text(c.cx(0) + 33, 84, 'entry (1, 2)', { cls: 'small alt' });
  body += text(260, 300, `1 ${TIMES} 6 + 2 ${TIMES} 8 = 22`, { cls: 'big' });
  return frame('matrix-multiplication', 'Multiplying two matrices', 'Two 2 by 2 matrices multiplied together, with the answer after an equals sign. Row 1 of the first matrix, 1 and 2, is boxed, and column 2 of the second matrix, 6 and 8, is boxed. The entry in row 1, column 2 of the answer, 22, is boxed too. Underneath: 1 times 6 plus 2 times 8 equals 22. Each entry of the product comes from one row times one column.', body);
}

function transposeFig() {
  const g = grid(40, 120, [['1', '2', '3'], ['4', '5', '6']], { cw: 60, ch: 56 });
  const t = grid(340, 70, [['1', '4'], ['2', '5'], ['3', '6']], { cw: 60, ch: 56 });
  let body = g.row(0, TINTED) + t.col(0, TINTED) + g.svg + t.svg;
  body += arrow(g.right + 26, g.cy(0) - 4, t.left - 22, t.cy(1), { colour: 'strand', width: 4 });
  body += text(g.left + 90, g.top - 24, 'A', { cls: 'big alt' }) + text(t.left + 60, t.top - 22, 'A^T', { cls: 'big alt' });
  body += text(260, 336, 'row 1 of A becomes column 1 of A^T', { cls: 'small' });
  return frame('transpose', 'The transpose of a matrix', 'On the left, a matrix A with two rows and three columns; its first row, 1, 2, 3, is shaded. An arrow leads to its transpose, A T, on the right, which has three rows and two columns; its first column, 1, 2, 3, is shaded. Row 1 of A has become column 1 of the transpose, and row 2 has become column 2.', body);
}

function minorFig() {
  const g = grid(70, 80, [['1', '2', '3'], ['0', '4', '5'], ['1', '0', '6']], { cw: 70, ch: 60 });
  let body = g.cell(1, 0, TINTED) + g.cell(1, 2, TINTED) + g.cell(2, 0, TINTED) + g.cell(2, 2, TINTED) + g.svg;
  body += seg(g.left - 4, g.cy(0), g.right + 4, g.cy(0), 'tangent') + seg(g.cx(1), g.top - 4, g.cx(1), g.bottom + 4, 'tangent');
  body += ring(g.cx(1), g.cy(0), 24, { cls: 'tangent' });
  body += text(g.left + 138, 50, 'cross out the row and column of 2', { cls: 'small tangent-t' });
  const m = grid(370, 130, [['0', '5'], ['1', '6']], { cw: 50, ch: 52, bars: true });
  body += m.svg;
  body += arrow(g.right + 18, g.cy(1) + 30, m.left - 22, m.cy(0) + 26, { colour: 'strand', width: 3 });
  body += text(m.left + 50, m.bottom + 50, 'the minor of 2', { cls: 'alt' });
  return frame('minor', 'The minor of an entry', 'A 3 by 3 matrix. The entry 2, in row 1 and column 2, is circled, and a red line is drawn through its whole row and its whole column. The four entries left over, 0, 5, 1 and 6, are shaded. An arrow leads to the 2 by 2 determinant they make, labelled the minor of 2.', body);
}

function signChequerboard() {
  const signs = [['+', MINUS, '+'], [MINUS, '+', MINUS], ['+', MINUS, '+']];
  const g = grid(170, 60, signs, { cw: 80, ch: 70, cls: 'big' });
  let body = '';
  for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) if ((i + j) % 2 === 1) body += g.cell(i, j, TINTED);
  body += g.svg;
  body += text(260, 330, 'plus where row + column is even', { cls: 'small' });
  return frame('sign-chequerboard', 'The chequerboard of signs', 'A 3 by 3 grid of signs. The top row is plus, minus, plus; the middle row is minus, plus, minus; the bottom row is plus, minus, plus. The minus squares are shaded, so the signs alternate like the squares of a chessboard, starting with plus at the top left.', body);
}

function symmetricFig() {
  const g = grid(150, 60, [['5', '2', '-1'], ['2', '0', '3'], ['-1', '3', '4']], { cw: 80, ch: 70 });
  let body = g.cell(0, 0, TINTED) + g.cell(1, 1, TINTED) + g.cell(2, 2, TINTED) + g.svg;
  // The mirror line along the leading diagonal, drawn outside the grid only, so it never crosses a number.
  body += seg(g.left - 44, g.top - 44, g.left - 8, g.top - 8, 'guide') + seg(g.right + 8, g.bottom + 8, g.right + 44, g.bottom + 44, 'guide');
  // Each mirrored pair is marked with its own shape, so the pairs are told apart without colour.
  const mark = (i, j) => [[i, j], [j, i]];
  body += mark(0, 1).map(([i, j]) => ring(g.cx(j), g.cy(i), 26, { cls: 'curve' })).join('');
  body += mark(1, 2).map(([i, j]) => rect(g.cx(j) - 28, g.cy(i) - 26, 56, 52, { cls: 'curve' }).replace('rx="6"', 'rx="2" style="fill:none"')).join('');
  body += mark(0, 2).map(([i, j]) => ring(g.cx(j), g.cy(i), 28, { cls: 'line', dash: '6 5' })).join('');
  body += text(g.right + 48, g.bottom + 40, 'mirror', { cls: 'small', anchor: 'start' });
  body += text(260, 340, 'each entry matches its mirror image', { cls: 'small' });
  return frame('symmetric-matrix', 'A symmetric matrix', 'A 3 by 3 matrix with its leading diagonal, 5, 0 and 4, shaded, and a dashed mirror line pointing along that diagonal. The entries above the diagonal are each marked with a shape, and their mirror images below the diagonal carry the same shape: two 2s in circles, two 3s in squares and two minus 1s in dashed circles. The pairs are equal, so the matrix equals its transpose.', body, { height: 360 });
}

// ---------- transformations of the plane ----------

function imageOfPoint() {
  const p = equal({ xmin: -1, xmax: 6, cy: 2, ticks: true, grid: true });
  garrow(p, 2, 1, 3.9, 2.95, { colour: 'strand', width: 4 });
  p.point(2, 1, { label: 'object P (2, 1)', dx: 14, dy: 30 }).point(4, 3, { label: `image P${PRIME} (4, 3)`, dx: -12, dy: -18, anchor: 'end' });
  return p.svg(opts('image-of-a-point', 'An object and its image', `A grid with the point P at (2, 1), labelled the object, and the point P${PRIME} at (4, 3), labelled the image. An arrow runs from P to P${PRIME}: the transformation sends the object to its image.`));
}

function unitSquare() {
  const p = equal({ xmin: -0.6, xmax: 4.6, cy: 1.2, ticks: true, tickLabels: false, grid: true });
  shape(p, [[0, 0], [3, 0], [4, 2], [1, 2]], 'curve', TINT);
  shape(p, [[0, 0], [1, 0], [1, 1], [0, 1]], 'curve-b');
  garrow(p, 0, 0, 3, 0, { colour: 'red', width: 4 });
  garrow(p, 0, 0, 1, 2, { colour: 'red', width: 4 });
  p.text(0.5, 0.5, 'area 1', { cls: 'small' });
  p.text(3, 0, '(3, 0)', { cls: 'small', dy: 32 }).text(1, 2, '(1, 2)', { cls: 'small', dy: -14 });
  p.text(3.4, 1.15, 'image', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('unit-square', 'The unit square and its image', 'The unit square, with corners (0, 0), (1, 0), (1, 1) and (0, 1) and area 1, is drawn dashed. The matrix with columns (3, 0) and (1, 2) sends it to the shaded parallelogram with corners (0, 0), (3, 0), (4, 2) and (1, 2). Two arrows from the origin show the columns: the images of (1, 0) and (0, 1) are the two sides of the parallelogram.'));
}

function reflectionFig() {
  const p = equal({ xmin: -0.5, xmax: 4.5, cy: 1.9, height: 420, ticks: true, grid: true });
  p.line(-0.5, -0.5, 4.5, 4.5, { cls: 'guide-dot' });
  const T = [[2, 0.5], [3.5, 0.5], [3.5, 1.5]];
  shape(p, T, 'curve-b');
  shape(p, T.map(([x, y]) => [y, x]), 'curve', TINT);
  garrow(p, 3.5, 1.5, 1.58, 3.42, { colour: 'soft', width: 2, dash: '6 6' });
  p.text(3.05, 0.85, 'T', { cls: 'alt' }).text(0.95, 3.05, `T${PRIME}`, { cls: 'alt' });
  p.text(3.4, 3.6, 'y = x', { cls: 'small', anchor: 'end' });
  return p.svg(opts('reflection-matrix', 'A reflection in the line y = x', `A dotted mirror line y equals x through the origin. A triangle T below the line, drawn dashed, and its shaded image T${PRIME} above the line, the same distance from it on the other side. A dashed arrow joins one corner to its image, crossing the mirror at right angles. Each point has its coordinates swapped.`));
}

function rotationFig() {
  const p = equal({ xmin: -1.6, xmax: 2.0, cy: 0.6, ticks: false, grid: false });
  const t = 35 * RAD;
  p.parametric((s) => Math.cos(s), (s) => Math.sin(s), -0.2, Math.PI / 2 + 0.6, { cls: 'guide', samples: 90 });
  garrow(p, 0, 0, 1, 0, { colour: 'ink', width: 3, dash: '8 6' });
  garrow(p, 0, 0, 0, 1, { colour: 'ink', width: 3, dash: '8 6' });
  garrow(p, 0, 0, Math.cos(t), Math.sin(t), { colour: 'strand', width: 5 });
  garrow(p, 0, 0, -Math.sin(t), Math.cos(t), { colour: 'strand', width: 5 });
  p.parametric((s) => 0.36 * Math.cos(s), (s) => 0.36 * Math.sin(s), 0, t, { cls: 'line', samples: 30 });
  p.parametric((s) => 0.3 * Math.cos(s), (s) => 0.3 * Math.sin(s), Math.PI / 2, Math.PI / 2 + t, { cls: 'line', samples: 30 });
  p.text(0.5, 0.12, THETA, { cls: 'alt' }).text(-0.12, 0.45, THETA, { cls: 'alt' });
  p.text(1, 0, '(1, 0)', { cls: 'small', dy: 30 }).text(0, 1, '(0, 1)', { cls: 'small', dx: 40, dy: -12 });
  p.text(Math.cos(t), Math.sin(t), `(cos ${THETA}, sin ${THETA})`, { cls: 'small alt', anchor: 'start', dx: 10, dy: -8 });
  p.text(-Math.sin(t), Math.cos(t), `(${MINUS}sin ${THETA}, cos ${THETA})`, { cls: 'small alt', anchor: 'end', dx: -6, dy: -10 });
  return p.svg(opts('rotation-matrix', 'A rotation about the origin', `The points (1, 0) and (0, 1), drawn as dashed arrows from the origin, are both turned anticlockwise through the angle ${THETA} about the origin, staying on the circle of radius 1. Their images, drawn as solid arrows, are (cos ${THETA}, sin ${THETA}) and (minus sin ${THETA}, cos ${THETA}). These two images are the columns of the rotation matrix.`));
}

function enlargementFig() {
  const p = equal({ xmin: -0.5, xmax: 5, cy: 1.6, ticks: true, grid: true });
  const T = [[1, 0.5], [2, 0.5], [1, 1.5]];
  T.forEach(([x, y]) => p.line(0, 0, 2.3 * x, 2.3 * y, { cls: 'guide' }));
  shape(p, T, 'curve-b');
  shape(p, T.map(([x, y]) => [2 * x, 2 * y]), 'curve', TINT);
  p.point(0, 0);
  p.text(1.3, 0.85, 'T', { cls: 'alt' }).text(2.6, 1.6, `T${PRIME}`, { cls: 'alt' });
  p.text(4.9, 3.2, 'scale factor 2', { cls: 'small', anchor: 'end' });
  return p.svg(opts('enlargement-matrix', 'An enlargement with centre the origin', `A small triangle T, drawn dashed, and its shaded image T${PRIME}, twice as far from the origin in every direction. Dashed guide lines run from the origin through each corner of T to the matching corner of T${PRIME}. The centre of the enlargement is the origin and the scale factor is 2.`));
}

function stretchFig() {
  const p = equal({ xmin: -0.5, xmax: 5, cy: 1.6, ticks: true, grid: true });
  shape(p, [[1, 1], [2, 1], [2, 2], [1, 2]], 'curve-b');
  shape(p, [[2, 1], [4, 1], [4, 2], [2, 2]], 'curve', TINT);
  garrow(p, 1, 2.4, 2, 2.4, { colour: 'soft', width: 3 });
  garrow(p, 2, 2.75, 4, 2.75, { colour: 'soft', width: 3 });
  p.text(1.5, 1.5, 'S', { cls: 'alt' }).text(3, 1.5, `S${PRIME}`, { cls: 'alt' });
  p.text(0.1, 3.15, 'every x-coordinate is doubled', { cls: 'small', anchor: 'start' });
  return p.svg(opts('stretch-matrix', 'A stretch parallel to the x-axis', `A square S with corners (1, 1) and (2, 2), drawn dashed, and its shaded image S${PRIME}, a rectangle from x equals 2 to x equals 4 with the same height. Arrows above show the left side moving from x equals 1 to x equals 2 and the right side from x equals 2 to x equals 4. The stretch is parallel to the x-axis with scale factor 2: every x-coordinate is doubled and every y-coordinate stays the same.`));
}

function compositeFig() {
  const box = (cx, label) => rect(cx - 52, 110, 104, 64) + text(cx, 152, label, { cls: 'big' });
  let body = box(70, 'P') + box(260, 'AP') + box(450, 'BAP');
  body += arrow(124, 142, 204, 142, { colour: 'ink', width: 4 }) + arrow(314, 142, 394, 142, { colour: 'ink', width: 4 });
  body += text(164, 96, 'A first', { cls: 'small' }) + text(354, 96, 'then B', { cls: 'small' });
  body += `<path class="curve" style="fill:none" d="M70 178 C 70 280, 450 280, 450 190"/>` + arrow(450, 222, 450, 180, { colour: 'strand', width: 4 });
  body += text(260, 300, 'one matrix: BA', { cls: 'big alt' });
  return frame('composite-transformation', 'Two transformations, one after the other', 'Three boxes in a row: P, then AP, then BAP. An arrow labelled A first goes from P to AP, and an arrow labelled then B goes from AP to BAP. A long curved arrow underneath goes straight from P to BAP, labelled one matrix: BA. The matrix done first is written on the right.', body);
}

function inverseFig() {
  let body = dot(110, 180, 9) + dot(410, 180, 9);
  body += text(86, 190, 'P', { cls: 'big', anchor: 'end' }) + text(434, 190, 'Q', { cls: 'big', anchor: 'start' });
  body += `<path class="curve" style="fill:none" d="M120 160 C 180 60, 340 60, 396 156"/>` + arrow(380, 132, 400, 164, { colour: 'strand', width: 4 });
  body += `<path class="curve-b" style="fill:none" d="M400 200 C 340 300, 180 300, 124 204"/>` + arrow(140, 228, 120, 196, { colour: 'ink', width: 4 });
  body += text(260, 70, 'M', { cls: 'big alt' }) + text(260, 316, 'M^-1', { cls: 'big' });
  body += text(260, 362, 'M^-1 M = I: back where you started', { cls: 'small' });
  return frame('inverse-matrix', 'A matrix and its inverse', 'Two points, P and Q. A solid curved arrow labelled M goes from P to Q. A dashed curved arrow labelled M inverse comes back from Q to P. Doing M and then its inverse leaves every point where it started, so M inverse times M is the identity matrix.', body, { height: 380 });
}

function singularFig() {
  const p = equal({ xmin: -1, xmax: 7, cy: 2.2, ticks: true, grid: true });
  p.line(0, 0, 7, 3.5, { cls: 'guide' });
  shape(p, [[0, 0], [1, 0], [1, 1], [0, 1]], 'curve-b', TINT);
  p.line(0, 0, 6, 3, { cls: 'curve' });
  garrow(p, 0, 0, 2, 1, { colour: 'red', width: 4 });
  p.point(4, 2).point(6, 3);
  p.text(2, 1, '(2, 1)', { cls: 'small', dy: 34 }).text(4, 2, '(4, 2)', { cls: 'small', dy: 34 }).text(6, 3, '(6, 3)', { cls: 'small', dy: 34 });
  p.text(0.3, 4.35, 'the square is squashed', { cls: 'small', anchor: 'start' }).text(0.3, 3.6, 'onto a line', { cls: 'small', anchor: 'start' });
  return p.svg(opts('singular-matrix', 'A singular matrix squashes the plane', 'The unit square is drawn dashed and shaded. The matrix with columns (2, 1) and (4, 2) has determinant 0. It sends the corners of the square to (0, 0), (2, 1), (4, 2) and (6, 3), which all lie on one dashed line through the origin, so the whole square lands on the thick segment of that line and its area becomes 0.'));
}

function areaScaleFactor() {
  const p = equal({ xmin: -0.8, xmax: 5, cy: 1.3, ticks: true, grid: true });
  shape(p, [[0, 0], [4, 2], [0, 2]], 'curve', TINT);
  shape(p, [[0, 0], [2, 0], [0, 2]], 'curve-b');
  p.text(0.6, 0.55, 'area 2', { cls: 'small' });
  p.text(1.35, 1.55, 'area 4', { cls: 'small alt' });
  p.text(4.9, 0.4, 'det = 2', { cls: 'alt', anchor: 'end' });
  return p.svg(opts('area-scale-factor', 'The area scale factor', 'A triangle with corners (0, 0), (2, 0) and (0, 2), of area 2, is drawn dashed. A matrix with determinant 2 sends it to the shaded triangle with corners (0, 0), (4, 2) and (0, 2), of area 4. Every area is multiplied by the size of the determinant, here 2.'));
}

function orientationFig() {
  const p = equal({ xmin: -4, xmax: 4, cy: 1.2, ticks: true, grid: true, xtickFormat: unlabelledMinusOne });
  const T = [[1, 0.8], [3, 0.8], [1, 2.6]];
  shape(p, T, 'curve', TINT);
  shape(p, T.map(([x, y]) => [-x, y]), 'curve-b', TINT);
  const names = ['A', 'B', 'C'];
  T.forEach(([x, y], k) => {
    p.text(x, y, names[k], { cls: 'small alt', dx: k === 1 ? 16 : -6, dy: k === 2 ? -12 : 30, anchor: k === 1 ? 'start' : 'end' });
    p.text(-x, y, `${names[k]}${PRIME}`, { cls: 'small', dx: [8, -16, -10][k], dy: k === 2 ? -12 : 30, anchor: k === 0 ? 'start' : 'end' });
  });
  p.raw(arcArrow(p.X(1.55), p.Y(1.35), 22, 200, 470));
  p.raw(arcArrow(p.X(-1.55), p.Y(1.35), 22, -20, -290));
  p.text(2.4, 3.45, 'anticlockwise', { cls: 'small alt' }).text(-2.4, 3.45, 'clockwise', { cls: 'small' });
  return withoutOriginLabel(p.svg(opts('orientation', 'A reflection reverses orientation', `A shaded triangle ABC on the right of the y-axis, whose corners go round anticlockwise, shown by a small curved arrow. Its mirror image A${PRIME}B${PRIME}C${PRIME} in the y-axis, on the left, has corners that go round clockwise, shown by a curved arrow the other way. The reflection, with a negative determinant, has reversed the orientation.`)));
}

// ---------- invariant points and lines ----------

function invariantPoint() {
  const p = equal({ xmin: -2, xmax: 5, cy: 1.2, ticks: true, grid: true });
  garrow(p, 2, 0, 3.88, 1.88, { colour: 'soft', width: 3 });
  garrow(p, 0, 1, -0.88, 0.12, { colour: 'soft', width: 3 });
  p.point(2, 0).point(0, 1).point(4, 2, { open: true }).point(-1, 0, { open: true });
  p.raw(ring(p.X(1), p.Y(1), 22, { cls: 'curve' }));
  p.point(1, 1);
  p.text(1, 1, '(1, 1)', { cls: 'alt', anchor: 'start', dx: 28, dy: 8 });
  p.text(-1.9, 2.55, '(1, 1) does not move', { cls: 'small', anchor: 'start' });
  return p.svg(opts('invariant-point', 'An invariant point', 'A grid showing what one matrix does to three points. The point (2, 0) moves along an arrow to (4, 2), and the point (0, 1) moves along an arrow to (minus 1, 0); their images are hollow dots. The point (1, 1) is circled and does not move: its image is itself, so it is an invariant point.'));
}

function lineOfInvariantPoints() {
  const p = equal({ xmin: -3.5, xmax: 3.5, cy: 0, ticks: false, grid: true });
  p.line(-3.5, 0, 3.5, 0, { cls: 'curve' });
  [[-2.8, 0], [-1.6, 0], [0.4, 0], [2.1, 0]].forEach(([x, y]) => p.point(x, y));
  [[-0.4, 1.8], [1.2, 1.2], [2.9, 1.9]].forEach(([x, y]) => {
    garrow(p, x, y - 0.15, x, -y + 0.05, { colour: 'soft', width: 2, dash: '6 6' });
    p.point(x, y, { open: true });
  });
  p.text(-3.3, 0, 'mirror', { cls: 'small alt', anchor: 'start', dy: -16 });
  p.text(-3.3, 0, 'its points stay', { cls: 'small alt', anchor: 'start', dy: 34 });
  return p.svg(opts('line-of-invariant-points', 'A line of invariant points', 'A reflection in the x-axis. The x-axis, the mirror, is drawn thick, and four dots on it stay where they are: every point of the mirror is its own image. Three points off the mirror, drawn hollow, move across it along dashed arrows to their mirror images. The mirror is a line of invariant points.'));
}

function invariantLineFig() {
  const p = equal({ xmin: -0.5, xmax: 5, cy: 1.6, ticks: true, grid: true });
  p.line(-0.5, 1.5, 5, 1.5, { cls: 'curve' });
  garrow(p, 0.5, 1.5, 0.96, 1.5, { colour: 'red', width: 4 });
  garrow(p, 1.5, 1.5, 2.94, 1.5, { colour: 'red', width: 4 });
  p.point(0.5, 1.5, { open: true }).point(1, 1.5).point(1.5, 1.5, { open: true }).point(3, 1.5);
  p.text(4.9, 1.5, 'y = 1.5', { cls: 'alt', anchor: 'end', dy: -18 });
  p.text(0.1, 3.05, 'the points slide along the line,', { cls: 'small', anchor: 'start' }).text(0.1, 2.65, 'and the line is sent onto itself', { cls: 'small', anchor: 'start' });
  return p.svg(opts('invariant-line', 'An invariant line', 'The stretch that doubles every x-coordinate, acting on the line y equals 1.5, drawn thick. Two points of the line, drawn hollow, move along red arrows to new points, drawn solid, that are still on the same line. The points move, but the line as a whole is sent onto itself, so it is an invariant line.'));
}

function shearFig() {
  const p = equal({ xmin: -0.8, xmax: 3.6, cy: 0.9, ticks: true, grid: true });
  shape(p, [[0, 0], [1, 0], [2.5, 1], [1.5, 1]], 'curve', TINT);
  shape(p, [[0, 0], [1, 0], [1, 1], [0, 1]], 'curve-b');
  garrow(p, 0, 1, 1.45, 1, { colour: 'red', width: 4 });
  p.line(-0.8, 0, 3.6, 0, { cls: 'curve' });
  p.text(3.5, 0, 'fixed line', { cls: 'small alt', anchor: 'end', dy: 30 });
  p.text(0.7, 1, 'slides', { cls: 'small', dy: -16 });
  return p.svg(opts('shear', 'A shear', 'The unit square, drawn dashed, and its shaded image under a shear that keeps the x-axis fixed. The bottom edge, on the x-axis, does not move. The top edge slides to the right, shown by a red arrow, so the square becomes a parallelogram with the same base and the same height, and so the same area.'));
}

// ---------- three planes, seen end on ----------

function endOnLine(cx, cy, angleDeg, half, cls) {
  const ux = Math.cos(angleDeg * RAD);
  const uy = -Math.sin(angleDeg * RAD);
  return seg(cx - ux * half, cy - uy * half, cx + ux * half, cy + uy * half, cls);
}

function sheafFig() {
  const cx = 260;
  const cy = 170;
  let body = endOnLine(cx, cy, 0, 210, 'curve') + endOnLine(cx, cy, 60, 150, 'curve-b') + endOnLine(cx, cy, 120, 150, 'line');
  body += dot(cx, cy, 10);
  body += text(cx + 62, cy + 40, 'the common line', { cls: 'small alt', anchor: 'start' }) + text(cx + 62, cy + 66, '(seen end on)', { cls: 'small', anchor: 'start' });
  body += text(462, cy - 14, 'plane 1', { cls: 'small', anchor: 'end' }) + text(cx + 82, 34, 'plane 2', { cls: 'small', anchor: 'start' }) + text(cx - 82, 34, 'plane 3', { cls: 'small', anchor: 'end' });
  return frame('sheaf-of-planes', 'A sheaf of planes, seen end on', 'Three planes seen edge on, looking straight along the line they share, so each plane looks like a straight line. The three lines all cross at one dot, which is the common line seen end on. Every point of that line is on all three planes.', body, { height: 340 });
}

function prismFig() {
  const A = [130, 280];
  const B = [390, 280];
  const C = [260, 60];
  const extend = ([x1, y1], [x2, y2], cls) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return seg(x1 - dx * 0.15, y1 - dy * 0.15, x2 + dx * 0.15, y2 + dy * 0.15, cls);
  };
  let body = poly([A, B, C], { cls: 'shade', fill: TINT }) + extend(A, B, 'curve') + extend(B, C, 'curve-b') + extend(C, A, 'line');
  body += dot(...A, 9) + dot(...B, 9) + dot(...C, 9);
  body += text(260, 222, 'no point on', { cls: 'small' }) + text(260, 246, 'all three', { cls: 'small' });
  body += text(260, 345, 'each dot: two planes meet in a line', { cls: 'small alt' });
  return frame('prism-of-planes', 'A prism of planes, seen end on', 'Three planes seen edge on, looking along the direction they all run in, so each plane looks like a straight line. The three lines cross in pairs at three dots, the corners of a shaded triangle: each dot is a line where two of the planes meet, seen end on. No point is on all three planes.', body);
}

// ---------- eigenvectors ----------

function eigenvectorFig() {
  const p = equal({ xmin: -1.2, xmax: 6.2, cy: 2.3, height: 400, ticks: true, grid: true });
  p.line(-1.2, -1.2, 6.2, 6.2, { cls: 'guide' });
  garrow(p, 0, 0, 4, 4, { colour: 'strand', width: 5 });
  garrow(p, 0, 0, 1, 1, { colour: 'red', width: 6 });
  garrow(p, 0, 0, 1, 0, { colour: 'ink', width: 4 });
  garrow(p, 0, 0, 3, 2, { colour: 'ink', width: 3, dash: '8 6' });
  p.text(1, 1, 'v', { cls: 'big tangent-t', dx: 18, dy: 8, anchor: 'start' }).text(4, 4, 'Av = 4v', { cls: 'alt', dx: -14, dy: -12, anchor: 'end' });
  p.text(1, 0, 'u', { cls: 'big', dy: 34 }).text(3, 2, 'Au', { cls: '', dx: 12, dy: 10, anchor: 'start' });
  p.text(6, 0.6, 'u is turned', { cls: 'small', anchor: 'end' });
  return withoutOriginLabel(p.svg(opts('eigenvector', 'An eigenvector stays on its line', 'A matrix A acts on two vectors. The vector v points along a dashed line through the origin, and its image Av, four times as long, lies on the same line: v is an eigenvector. The vector u along the x-axis has an image Au that points in a different direction, so u is not an eigenvector.')));
}

function eigenvalueFig() {
  const p = equal({ xmin: -3.2, xmax: 4, cy: 1.2, height: 400, ticks: true, grid: true });
  p.line(-3.2, -3.2, 4, 4, { cls: 'guide' });
  p.line(-3.2, 3.2, 4, -4, { cls: 'guide' });
  garrow(p, 0, 0, 3, 3, { colour: 'strand', width: 5 });
  garrow(p, 0, 0, 1, 1, { colour: 'red', width: 6 });
  garrow(p, 0, 0, -1, 1, { colour: 'strand', width: 5 });
  garrow(p, 0, 0, 1, -1, { colour: 'red', width: 6 });
  p.text(2.75, 3.65, `${LAMBDA} = 3:`, { cls: 'alt', anchor: 'end' }).text(2.75, 3.0, 'stretched', { cls: 'alt', anchor: 'end' });
  p.text(-1.15, 1.95, `${LAMBDA} = ${MINUS}1:`, { cls: 'alt', anchor: 'end' }).text(-1.15, 1.25, 'reversed', { cls: 'alt', anchor: 'end' });
  p.text(1, 1, 'v_1', { cls: 'tangent-t', dx: 14, dy: 14, anchor: 'start' }).text(1, -1, 'v_2', { cls: 'tangent-t', dx: -14, dy: 18, anchor: 'end' });
  return withoutOriginLabel(p.svg(opts('eigenvalue', 'Eigenvalues as stretch factors', `Two eigenvector directions of one matrix, drawn as dashed lines through the origin. Along the first, the eigenvector v1 is sent to a vector three times as long in the same direction: its eigenvalue is 3. Along the second, the eigenvector v2 is sent to the same length in the opposite direction: its eigenvalue is minus 1.`)));
}

export const FIGS = {
  'matrix-order': matrixOrder(),
  'matrix-entry': matrixEntry(),
  'leading-diagonal': leadingDiagonal(),
  'matrix-multiplication': matrixMultiplication(),
  'image-of-a-point': imageOfPoint(),
  'unit-square': unitSquare(),
  'reflection-matrix': reflectionFig(),
  'rotation-matrix': rotationFig(),
  'enlargement-matrix': enlargementFig(),
  'stretch-matrix': stretchFig(),
  'composite-transformation': compositeFig(),
  'invariant-point': invariantPoint(),
  'line-of-invariant-points': lineOfInvariantPoints(),
  'invariant-line': invariantLineFig(),
  shear: shearFig(),
  'area-scale-factor': areaScaleFactor(),
  orientation: orientationFig(),
  'singular-matrix': singularFig(),
  'inverse-matrix': inverseFig(),
  minor: minorFig(),
  transpose: transposeFig(),
  'sign-chequerboard': signChequerboard(),
  'sheaf-of-planes': sheafFig(),
  'prism-of-planes': prismFig(),
  eigenvector: eigenvectorFig(),
  eigenvalue: eigenvalueFig(),
  'symmetric-matrix': symmetricFig(),
};
