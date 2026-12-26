// Pictures made of cells: boxes and text, with no axes (matrices written as grids, orders of a product, the pattern of signs).
// Everything is placed in SVG units with x across and y down. The cells carry data-row and data-col, so a test can read a grid back.
//
//   const s = sheet(540, 200);
//   const g = s.grid({ x: 20, y: 40, cell: 54, entries: [[1, 3], [2, -1]], name: 'P', tinted: [[1, 1], [1, 2]] });
//   s.text(g.centre(1, 1)[0], 180, 'P');
//   return s.svg({ id: 'matrices-arithmetic-product', title: '...', desc: '...' });
import { plane, label } from '../alevel/figure-lib.mjs';

const f = (value) => (Math.round(value * 100) / 100).toString();
/** The clear space left from the middle of a cell, round a single letter or digit, by a line struck through it. */
export const CLEAR_ACROSS = 14;
export const CLEAR_UP = 25;
export const CLEAR_DOWN = 21;
/** How far a strike runs past the grid at each end. */
export const STRIKE_PAST = 14;
/** Clear space left round a ring, when a strike passes a ringed cell. */
const CLEAR_RING = 26;

export function sheet(width, height) {
  const base = plane({ xmin: 0, xmax: 1, ymin: 0, ymax: 1, width, height, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });
  const raw = (markup) => base.raw(markup);

  /** A straight stroke. */
  const line = (x1, y1, x2, y2, cls = 'line', data = '') => raw(`<line class="${cls}"${data ? ` ${data}` : ''} x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`);
  /** A rectangle drawn as a polygon, so it can be tinted (shade) or boxed (box). */
  const rect = (x, y, w, h, cls, data = '') => raw(`<polygon class="${cls}"${data ? ` ${data}` : ''} points="${[[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => `${f(a)},${f(b)}`).join(' ')}"/>`);
  /** Words centred on x, with the baseline at y. */
  const text = (x, y, words, { cls = '', anchor = 'middle' } = {}) => raw(`<text class="svg-t ${cls}" x="${f(x)}" y="${f(y)}" text-anchor="${anchor}">${label(String(words))}</text>`);
  const circle = (x, y, radius, cls = 'pt-open', data = '') => raw(`<circle class="${cls}"${data ? ` ${data}` : ''} cx="${f(x)}" cy="${f(y)}" r="${radius}"/>`);
  /** An arrowhead with its tip at (x, y), pointing along (dx, dy). */
  const head = (x, y, dx, dy) => {
    const length = Math.hypot(dx, dy);
    const [ux, uy] = [dx / length, dy / length];
    const [bx, by] = [x - 14 * ux, y - 14 * uy];
    raw(`<polygon class="arrowhead" points="${f(x)},${f(y)} ${f(bx - 7 * uy)},${f(by + 7 * ux)} ${f(bx + 7 * uy)},${f(by - 7 * ux)}"/>`);
  };

  /**
   * A grid of square cells with its top left corner at (x, y). Rows and columns are numbered from 1.
   * tinted: cells shaded. ringed: cells with a ring round the entry. struckRows / struckCols: a line through the row or column,
   * running past the grid at both ends and
   * broken round each entry and ring so that none is crossed.
   */
  const grid = ({ x, y, cell, entries, name = '', tinted = [], ringed = [], struckRows = [], struckCols = [] }) => {
    const rows = entries.length;
    const cols = entries[0].length;
    const centre = (row, col) => [x + (col - 0.5) * cell, y + (row - 0.5) * cell];
    const has = (list, row, col) => list.some(([a, b]) => a === row && b === col);
    for (const [row, col] of tinted) rect(x + (col - 1) * cell, y + (row - 1) * cell, cell, cell, 'shade', `data-tinted="${name}" data-row="${row}" data-col="${col}"`);
    for (let row = 0; row <= rows; row += 1) line(x, y + row * cell, x + cols * cell, y + row * cell, 'tick');
    for (let col = 0; col <= cols; col += 1) line(x + col * cell, y, x + col * cell, y + rows * cell, 'tick');
    entries.forEach((values, rowIndex) => values.forEach((value, colIndex) => {
      const [row, col] = [rowIndex + 1, colIndex + 1];
      const [cx, cy] = centre(row, col);
      const ring = has(ringed, row, col);
      if (ring) circle(cx, cy, 23, 'pt-open', `data-ringed="${name}" data-row="${row}" data-col="${col}"`);
      if (struckRows.includes(row)) {
        const data = `data-struck="row" data-grid="${name}" data-row="${row}" data-col="${col}"`;
        const clear = ring ? CLEAR_RING : CLEAR_ACROSS;
        line(cx - cell / 2 - (col === 1 ? STRIKE_PAST : 0), cy, cx - clear, cy, 'line', data);
        line(cx + clear, cy, cx + cell / 2 + (col === cols ? STRIKE_PAST : 0), cy, 'line', data);
      }
      if (struckCols.includes(col)) {
        const data = `data-struck="col" data-grid="${name}" data-row="${row}" data-col="${col}"`;
        line(cx, cy - cell / 2 - (row === 1 ? STRIKE_PAST : 0), cx, cy - (ring ? CLEAR_RING : CLEAR_UP), 'line', data);
        line(cx, cy + (ring ? CLEAR_RING : CLEAR_DOWN), cx, cy + cell / 2 + (row === rows ? STRIKE_PAST : 0), 'line', data);
      }
      if (value !== '') raw(`<text class="svg-t" data-grid="${name}" data-row="${row}" data-col="${col}" x="${f(cx)}" y="${f(cy + 8)}" text-anchor="middle">${label(String(value))}</text>`);
    }));
    return { centre, x, y, width: cols * cell, height: rows * cell };
  };

  return { width, height, grid, line, rect, text, circle, head, raw, svg: (options) => base.svg(options) };
}
