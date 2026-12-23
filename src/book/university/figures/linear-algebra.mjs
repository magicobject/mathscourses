// Pictures for Linear algebra (src/pages/university/linear-algebra.html), used on the page as {fig:linear-algebra-...}.
import { TINT, frame, rect, text } from '../../alevel/term-figures/draw.mjs';

const BLANK = '';

/** A 3 by 3 square of numbers with its top left corner at (x, y). A blank cell is left white. */
function square(x, y, cell, rows, textClass = '') {
  return rows.map((row, rowIndex) => row.map((entry, column) => {
    const left = x + column * cell;
    const top = y + rowIndex * cell;
    return rect(left, top, cell, cell, { rx: 0, fill: entry === BLANK ? 'var(--white)' : TINT })
      + (entry === BLANK ? '' : text(left + cell / 2, top + cell / 2 + 9, String(entry), { cls: textClass }));
  }).join('')).join('');
}

const figure = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

const puzzle = () => figure(
  frame('linear-algebra-puzzle', 'A magic square with six cells rubbed out',
    'A 3 by 3 square of cells. The top row starts with 7 and then 18. The cell in the middle of the square is 10. The other six cells are blank.',
    square(140, 20, 80, [[7, 18, BLANK], [BLANK, 10, BLANK], [BLANK, BLANK, BLANK]], 'big'), { height: 280 }),
  'Three numbers are left. The other six are missing.',
);

const FAMOUS = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
const OTHER = [[1, 8, 3], [6, 4, 2], [5, 0, 7]];
const addSquares = (first, second) => first.map((row, i) => row.map((entry, j) => entry + second[i][j]));

const sum = () => figure(
  frame('linear-algebra-sum', 'Two magic squares added together',
    'Three 3 by 3 squares in a row, with a plus sign and an equals sign between them. The first has rows 2, 7, 6, then 9, 5, 1, then 4, 3, 8. The second has rows 1, 8, 3, then 6, 4, 2, then 5, 0, 7. The third has rows 3, 15, 9, then 15, 9, 3, then 9, 3, 15.',
    square(8, 20, 46, FAMOUS) + text(166, 98, '+', { cls: 'big' }) + square(191, 20, 46, OTHER) + text(350, 98, '=', { cls: 'big' })
    + square(374, 20, 46, addSquares(FAMOUS, OTHER)), { height: 180 }),
  'The lines add up to 15 in the first square, 12 in the second, and 27 in the third.',
);

const BASIS = { O: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], A: [[0, 1, -1], [-1, 0, 1], [1, -1, 0]], B: [[-1, 1, 0], [1, 0, -1], [0, -1, 1]] };

const basisSquares = () => figure(
  frame('linear-algebra-basis', 'Three magic squares called O, A and B',
    'Square O has 1 in every cell. Square A has rows 0, 1, minus 1, then minus 1, 0, 1, then 1, minus 1, 0. Square B has rows minus 1, 1, 0, then 1, 0, minus 1, then 0, minus 1, 1.',
    Object.entries(BASIS).map(([name, rows], index) => {
      const x = 11 + index * 180;
      return text(x + 69, 32, name, { cls: 'big alt' }) + square(x, 48, 46, rows.map((row) => row.map((entry) => String(entry).replace('-', '\u2212'))));
    }).join(''), { height: 205 }),
  'In O every line adds up to 3. In A and in B every line adds up to 0.',
);

export const FIGURES = { 'linear-algebra-puzzle': puzzle, 'linear-algebra-sum': sum, 'linear-algebra-basis': basisSquares };
