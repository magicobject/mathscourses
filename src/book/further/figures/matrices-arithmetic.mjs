// Figures for the Matrices and matrix arithmetic page (src/pages/courses/further-pure/matrices-arithmetic.html).
// Both are lesson pictures, built from the matrices and orders in the text, so their descriptions may give the numbers.
import { sheet } from '../grid-lib.mjs';

/** The matrices of the worked example "a 2 by 2 product". */
export const P = Object.freeze([Object.freeze([1, 3]), Object.freeze([2, -1])]);
export const Q = Object.freeze([Object.freeze([4, 0]), Object.freeze([2, 5])]);
export const product = (a, b) => a.map((row) => b[0].map((_, col) => row.reduce((total, value, k) => total + value * b[k][col], 0)));
/** The row of P and the column of Q that the picture follows. */
export const ROW = 1;
export const COLUMN = 2;
/** The orders [rows, columns] of the example "is the product defined". */
export const FIRST_ORDER = Object.freeze([2, 3]);
export const SECOND_ORDER = Object.freeze([3, 4]);

export const FIGURES = {
  'matrices-arithmetic-row-column': () => {
    const [width, cell, top] = [540, 56, 76];
    const s = sheet(width, 304);
    const answers = product(P, Q);
    const tintedRow = P[0].map((_, col) => [ROW, col + 1]);
    const tintedColumn = Q.map((_, row) => [row + 1, COLUMN]);
    const first = s.grid({ x: 24, y: top, cell, entries: P, name: 'P', tinted: tintedRow });
    const second = s.grid({ x: 182, y: top, cell, entries: Q, name: 'Q', tinted: tintedColumn });
    const result = s.grid({ x: 384, y: top, cell, entries: answers, name: 'PQ', tinted: [[ROW, COLUMN]] });
    s.text(339, top + cell + 8, '=');
    const under = top + 2 * cell + 38;
    s.text(first.x + first.width / 2, under, `P: row ${ROW}`);
    s.text(second.x + second.width / 2, under, `Q: column ${COLUMN}`);
    s.text(result.x + result.width / 2, under, 'PQ');
    // the arc from the tinted column of Q to the entry of PQ that the pair makes
    const [fromX] = second.centre(1, COLUMN);
    const [toX] = result.centre(ROW, COLUMN);
    s.raw(`<path class="line" data-arc="to-entry" d="M${fromX} ${top - 8} C${fromX} 14 ${toX} 14 ${toX} ${top - 20}"/>`);
    s.head(toX, top - 5, 0, 1);
    const terms = P[ROW - 1].map((value, k) => `${value}(${Q[k][COLUMN - 1]})`);
    const answer = answers[ROW - 1][COLUMN - 1];
    s.text(width / 2, under + 52, `${terms.join(' + ')} = ${answer}`);
    return s.svg({
      id: 'matrices-arithmetic-row-column',
      title: 'Row 1 of P with column 2 of Q makes the entry in row 1, column 2 of PQ',
      desc: `Three grids of numbers. P has rows ${P.map((row) => row.join(', ')).join(' and ')}, with its first row shaded. Q has rows ${Q.map((row) => row.join(', ')).join(' and ')}, with its second column shaded. PQ has rows ${answers.map((row) => row.join(', ')).join(' and ')}, with the entry in row 1, column 2 shaded. An arrow goes from the shaded column of Q to that entry. Underneath is the sum ${terms.join(' + ')} = ${answer}.`,
    });
  },
  'matrices-arithmetic-orders': () => {
    const s = sheet(540, 320);
    const unit = 40;
    const [rows, shared] = FIRST_ORDER;
    const [, columns] = SECOND_ORDER;
    const centres = [120, 370];
    [FIRST_ORDER, SECOND_ORDER].forEach(([down, across], index) => s.rect(centres[index] - (across * unit) / 2, 16, across * unit, down * unit, 'box', `data-order="${down},${across}"`));
    const words = 176;
    const [left, right] = centres;
    [[left, FIRST_ORDER], [right, SECOND_ORDER]].forEach(([x, [down, across]]) => {
      s.text(x - 40, words, down);
      s.text(x, words, 'by');
      s.text(x + 40, words, across);
    });
    const bracket = (x1, x2, depth) => s.raw(`<path class="line" d="M${x1} 192 V${depth} H${x2} V192"/>`);
    bracket(left + 40, right - 40, 212);
    s.text((left + right) / 2, 246, 'must match');
    bracket(left - 40, right + 40, 268);
    s.text((left + right) / 2, 304, `order of the product: ${rows} by ${columns}`);
    return s.svg({
      id: 'matrices-arithmetic-orders',
      title: `A ${rows} by ${shared} matrix times a ${shared} by ${columns} matrix: the middle numbers match and the outer numbers give the order`,
      desc: `Two rectangles side by side, the first ${rows} by ${shared} and the second ${shared} by ${columns}, each with its order written under it. A bracket joins the two inner numbers, ${shared} and ${shared}, and is labelled: must match. A second, wider bracket joins the two outer numbers, ${rows} and ${columns}, and is labelled: order of the product: ${rows} by ${columns}.`,
    });
  },
};
