// Figures for the Further Pure "Standard sums" page (src/pages/courses/further-pure/sums-of-series.html).
//
//   1. Lesson 3: a 6 by 6 square cut into bands of 1, 8 and 27 small squares, so the sum of the cubes is the square of the sum.
//   2. Lesson 5: the fifteen terms of the first worked example, the first five taken away and the other ten kept.
//   3. Lesson 6: a 5 by 5 square cut into bands of 1, 3, 5, 7 and 9 small squares.
// A band is an L shape: the small squares whose larger row or column number lies in the band. Each square carries its band, and
// test-unit/further-sums-of-series.test.mjs counts them again.
import { sheet } from '../grid-lib.mjs';

/** The sides of the squares that the bands build up to: 1, then 1 + 2, then 1 + 2 + 3 for the cubes; 1 to 5 for the odd numbers. */
export const CUBE_SIDES = Object.freeze([1, 3, 6]);
export const ODD_SIDES = Object.freeze([1, 2, 3, 4, 5]);
/** How many small squares each band holds: one square less the square before it. */
export const bandCounts = (sides) => sides.map((side, index) => side ** 2 - (sides[index - 1] ?? 0) ** 2);

/** The worked example: the sum from r = 6 to r = 15. */
export const KEPT = Object.freeze({ from: 6, to: 15 });

/** A square cut into L-shaped bands that grow from its lower left corner, each named in its corner square. Alternate bands are tinted. */
function bandedSquare(s, { left, base, cell, sides, names }) {
  const size = sides.at(-1);
  sides.forEach((side, index) => {
    const inner = sides[index - 1] ?? 0;
    for (let row = 1; row <= side; row += 1) {
      for (let column = 1; column <= side; column += 1) {
        if (Math.max(row, column) > inner) s.rect(left + (column - 1) * cell, base - row * cell, cell, cell, index % 2 === 0 ? 'shade' : 'plain', `${index % 2 === 0 ? '' : 'fill="none" '}data-band="${index + 1}"`);
      }
    }
  });
  for (let step = 0; step <= size; step += 1) {
    s.line(left + step * cell, base, left + step * cell, base - size * cell, 'grid');
    s.line(left, base - step * cell, left + size * cell, base - step * cell, 'grid');
  }
  for (const side of sides) s.rect(left, base - side * cell, side * cell, side * cell, 'line', `data-side="${side}"`);
  sides.forEach((side, index) => s.text(left + (side - 0.5) * cell, base - (side - 0.5) * cell + 8, names[index]));
}

/** A bracket along a level line, its two ends turned towards the thing it measures (up = -1, down = 1), named beside its middle. */
const bracket = (s, from, to, y, turn, data) => s.raw(`<path class="line" fill="none" ${data} d="M${from} ${y} v${12 * turn} H${to} v${-12 * turn}"/>`);

export const FIGURES = {
  // ---- lesson 3: the cubes as bands of a square ----
  'sums-of-series-cubes': () => {
    const s = sheet(540, 520);
    const [left, base, cell] = [90, 390, 60];
    bandedSquare(s, { left, base, cell, sides: CUBE_SIDES, names: ['1^3', '2^3', '3^3'] });
    CUBE_SIDES.forEach((side, index) => {
      const inner = CUBE_SIDES[index - 1] ?? 0;
      bracket(s, left + inner * cell + 5, left + side * cell - 5, base + 10, 1, `data-part="${side - inner}"`);
      s.text(left + ((inner + side) / 2) * cell, base + 56, side - inner);
    });
    s.text(left + 3 * cell, base + 106, 'side 1 + 2 + 3 = 6');
    return s.svg({
      id: 'sums-of-series-cubes',
      title: 'A 6 by 6 square cut into three bands that hold 1, 8 and 27 small squares',
      desc: 'A square of 6 rows of 6 small squares. The small square in the lower left corner is the first band, labelled 1 cubed. An L-shaped band 2 squares wide wraps round it, holds 8 small squares and is labelled 2 cubed. A band 3 squares wide wraps round both, holds 27 small squares and is labelled 3 cubed. Brackets under the square mark widths of 1, 2 and 3, and below is written: side 1 + 2 + 3 = 6.',
    });
  },

  // ---- lesson 5: the terms taken away and the terms kept ----
  'sums-of-series-kept': () => {
    const s = sheet(540, 330);
    const { from, to } = KEPT;
    const [left, top, width, height] = [15, 90, 34, 50];
    const edge = (terms) => left + terms * width;
    for (let r = 1; r <= to; r += 1) {
      const isKept = r >= from;
      s.rect(edge(r - 1), top, width, height, isKept ? 'shade' : 'shade-hatch', `${isKept ? '' : 'fill="url(#hatch)" '}data-term="${r}" data-kept="${isKept}"`);
      s.rect(edge(r - 1), top, width, height, 'line');
    }
    bracket(s, edge(0), edge(to), top - 12, -1, `data-bracket="1,${to}"`);
    s.text((edge(0) + edge(to)) / 2, top - 40, `the sum to ${to}`);
    for (const r of [1, from - 1, from, to]) s.text((edge(r - 1) + edge(r)) / 2, top + height + 32, r);
    bracket(s, edge(0), edge(from - 1) - 6, top + height + 46, 1, `data-bracket="1,${from - 1}"`);
    bracket(s, edge(from - 1) + 6, edge(to), top + height + 46, 1, `data-bracket="${from},${to}"`);
    const [awayX, keptX] = [(edge(0) + edge(from - 1)) / 2, (edge(from - 1) + edge(to)) / 2 + 6];
    s.text(awayX, top + height + 94, 'taken away:');
    s.text(awayX, top + height + 132, `the sum to ${from - 1}`);
    s.text(keptX, top + height + 94, 'kept:');
    s.text(keptX, top + height + 132, `${to} - ${from} + 1 = ${to - from + 1} terms`);
    return s.svg({
      id: 'sums-of-series-kept',
      title: 'Fifteen terms in a row: the first five are taken away and the other ten are kept',
      desc: `A strip of ${to} equal cells, one for each term from r = 1 to r = ${to}. A bracket over the whole strip reads: the sum to ${to}. Cells 1 to ${from - 1} are hatched, and a bracket under them reads: taken away, the sum to ${from - 1}. Cells ${from} to ${to} are shaded, and a bracket under them reads: kept, ${to} - ${from} + 1 = ${to - from + 1} terms.`,
    });
  },

  // ---- lesson 6: the odd numbers as bands of a square ----
  'sums-of-series-odd-numbers': () => {
    const s = sheet(540, 440);
    const names = bandCounts(ODD_SIDES);
    bandedSquare(s, { left: 110, base: 350, cell: 64, sides: ODD_SIDES, names });
    s.text(270, 406, `${names.join(' + ')} = ${ODD_SIDES.length}^2`);
    return s.svg({
      id: 'sums-of-series-odd-numbers',
      title: 'A 5 by 5 square cut into five bands that hold 1, 3, 5, 7 and 9 small squares',
      desc: 'A square of 5 rows of 5 small squares. One small square is in the lower left corner. Four L-shaped bands, each one square wide, wrap round it one after another. The bands are tinted in turn, and the corner square of each band shows how many small squares the band holds: 1, 3, 5, 7 and 9. Below is written: 1 + 3 + 5 + 7 + 9 = 5 squared.',
    });
  },
};
