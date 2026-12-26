// Figures for the Matrix inverses page (src/pages/courses/further-pure/matrix-inverses.html).
// All are lesson pictures, so their descriptions may give the numbers. The first is the picture of two points with one image
// from the Determinants page, drawn by the same function, with the way back that no inverse can take. The others are grids.
import { sameImagePicture } from './determinants.mjs';
import { sheet } from '../grid-lib.mjs';

/** The matrix of the first worked example of lesson 6. */
export const WORKED = Object.freeze([Object.freeze([1, 2, 1]), Object.freeze([0, 2, 1]), Object.freeze([0, 1, 1])]);
/** The sign put on the minor of the entry in row `row`, column `col`: the chequerboard. */
export const signOf = (row, col) => ((row + col) % 2 === 0 ? '+' : '\u2212');
export const SIGNS = Object.freeze([1, 2, 3].map((row) => Object.freeze([1, 2, 3].map((col) => signOf(row, col)))));
/** The matrix the lesson transposes, and the pairs of places that swap when a 3 by 3 matrix is transposed. */
export const EXAMPLE = Object.freeze([Object.freeze([1, 2, 3]), Object.freeze([4, 5, 6]), Object.freeze([7, 8, 9])]);
export const SWAPS = Object.freeze([[1, 2], [1, 3], [2, 3]].map(([row, col]) => Object.freeze([Object.freeze([row, col]), Object.freeze([col, row])])));

const [WIDTH, CELL] = [500, 76];
const LEFT = WIDTH / 2 - 1.5 * CELL;

export const FIGURES = {
  'matrix-inverses-same-image': () => sameImagePicture({
    id: 'matrix-inverses-same-image',
    wayBack: true,
    title: 'Two points with the same image, and a way back that would have to go to both',
    desc: 'Axes marked x and y with the same scale on both. A solid line through the origin and the point (6, 3) is labelled: every image is on this line. Dashed arrows go from the points (3, 0) and (0, 1) to the same point (6, 3). A third arrow goes back from (6, 3), forks, and points towards both (3, 0) and (0, 1), with a question mark at the fork.',
  }),
  'matrix-inverses-minor': () => {
    const s = sheet(WIDTH, 3 * CELL + 44);
    const corners = [[1, 1], [1, 3], [3, 1], [3, 3]];
    s.grid({ x: LEFT, y: 22, cell: CELL, entries: WORKED, name: 'minor', tinted: corners, struckRows: [2], struckCols: [2] });
    return s.svg({
      id: 'matrix-inverses-minor',
      title: 'Crossing out row 2 and column 2 of the matrix leaves the four corners',
      desc: 'The 3 by 3 matrix with rows 1, 2, 1, then 0, 2, 1, then 0, 1, 1, drawn as a grid. Row 2 and column 2 are struck through. The four corner cells are shaded: 1 and 1 on the top row, 0 and 1 on the bottom row.',
    });
  },
  'matrix-inverses-signs': () => {
    const s = sheet(WIDTH, 3 * CELL + 24);
    s.grid({ x: LEFT, y: 12, cell: CELL, entries: SIGNS, name: 'signs' });
    return s.svg({
      id: 'matrix-inverses-signs',
      title: 'The chequerboard of signs for a 3 by 3 matrix',
      desc: 'A 3 by 3 grid of signs. The top row is plus, minus, plus. The middle row is minus, plus, minus. The bottom row is plus, minus, plus.',
    });
  },
  'matrix-inverses-transpose': () => {
    const s = sheet(WIDTH, 3 * CELL + 116);
    const grid = s.grid({ x: LEFT, y: 12, cell: CELL, entries: EXAMPLE, name: 'transpose', tinted: [[1, 1], [2, 2], [3, 3]] });
    const clear = 24;
    for (const [from, to] of SWAPS) {
      const [x1, y1] = grid.centre(...from);
      const [x2, y2] = grid.centre(...to);
      const length = Math.hypot(x2 - x1, y2 - y1);
      const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
      const at = (along) => [x1 + along * ux, y1 + along * uy];
      const data = `data-swap="${from.join(',')} ${to.join(',')}"`;
      // the far corners swap by a path round the outside, so that nothing passes through the middle entry
      if (from[0] === 1 && to[0] === 3) {
        const [right, bottom] = [grid.x + grid.width, grid.y + grid.height];
        const [out, bend] = [44, 24];
        s.raw(`<path class="line" ${data} d="M${right + 14} ${y1} H${right + out - bend} Q${right + out} ${y1} ${right + out} ${y1 + bend} V${bottom + out - bend} Q${right + out} ${bottom + out} ${right + out - bend} ${bottom + out} H${x2 + bend} Q${x2} ${bottom + out} ${x2} ${bottom + out - bend} V${bottom + 14}"/>`);
        s.head(right + 3, y1, -1, 0);
        s.head(x2, bottom + 3, 0, -1);
        continue;
      }
      s.line(...at(clear + 10), ...at(length - clear - 10), 'line', data);
      s.head(...at(clear), -ux, -uy);
      s.head(...at(length - clear), ux, uy);
    }
    s.text(WIDTH / 2, 3 * CELL + 98, 'shaded diagonal: stays');
    return s.svg({
      id: 'matrix-inverses-transpose',
      title: 'Which entries swap when a 3 by 3 matrix is transposed',
      desc: 'The 3 by 3 grid with rows 1, 2, 3, then 4, 5, 6, then 7, 8, 9. The leading diagonal, 1, 5 and 9, is shaded and labelled: shaded diagonal: stays. Three double-headed arrows join the pairs that swap across it: 2 with 4, 6 with 8, and, by a path round the outside of the grid, 3 with 7.',
    });
  },
};
