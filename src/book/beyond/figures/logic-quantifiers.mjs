// Figure for logic-quantifiers: the two orders of "for every" and "there is" on a 4 by 4 grid of cases.
import { frame, text, rect, dot, TINT } from '../../alevel/term-figures/draw.mjs';

const [LEFT, TOP, CELL] = [64, 56, 56];
const VALUES = [0, 1, 2, 3];

/** A grid with a row for each x and a column for each y; holds(x, y) says whether a cell is marked. */
function grid(id, title, desc, holds, caption) {
  let body = text(LEFT + 2 * CELL, 32, 'choices of y', { cls: 'small' })
    + `<g transform="translate(36,${TOP + 2 * CELL}) rotate(-90)">${text(0, 0, 'choices of x', { cls: 'small' })}</g>`;
  for (const x of VALUES) {
    for (const y of VALUES) {
      const [left, top] = [LEFT + y * CELL, TOP + x * CELL];
      body += rect(left, top, CELL, CELL, { fill: holds(x, y) ? TINT : '', rx: 0 });
      if (holds(x, y)) body += dot(left + CELL / 2, top + CELL / 2, 9);
    }
  }
  return `<div style="flex:0 1 250px;max-width:340px">${frame(id, title, desc, body, { width: 300, height: TOP + 4 * CELL + 8 })}<p style="margin:4px 0 0;color:var(--ink)">${caption}</p></div>`;
}

/** The marked column of each row, top to bottom: all different. */
const COLUMN_FOR_ROW = [1, 3, 0, 2];
const SHARED_COLUMN = 2;

function twoOrders() {
  const eachRow = grid('fig-logic-order-1', 'A grid with one marked square in each row, each in a different column',
    'A 4 by 4 grid with a row for each x and a column for each y. Each row has one tinted square with a dot, and no two of them are in the same column.',
    (x, y) => COLUMN_FOR_ROW[x] === y, 'For every x there is a y: each row has its own mark, but no column is full.');
  const oneColumn = grid('fig-logic-order-2', 'A grid with one column marked from top to bottom',
    'A 4 by 4 grid with a row for each x and a column for each y. All four squares of one column are tinted with dots.',
    (x, y) => y === SHARED_COLUMN, 'There is a y such that for every x: one column works for all the rows.');
  return `<figure class="figure-lg"><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px">${eachRow}${oneColumn}</div><figcaption>A dot means that this x and this y work together.</figcaption></figure>`;
}

export const FIGURES = { 'logic-quantifiers-grids': twoOrders };
