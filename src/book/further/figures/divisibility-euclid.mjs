// Figures for the Further Pure "Divisibility" page (src/pages/courses/further-pure/divisibility-euclid.html).
//
// One lesson picture, drawn from the worked example of lesson 2: Euclid's algorithm on 56 and 24 as squares. A rectangle 56 long and
// 24 wide is cut into the biggest squares that fit, then the leftover strip is cut into the biggest squares that fit it, and so on.
// The sizes and counts are not typed in: they are worked out here by the algorithm itself (the unit test checks them against its own
// independent version), and the side of the last square is the HCF.
import { plane } from '../../alevel/figure-lib.mjs';

export const LENGTH = 56;
export const WIDTH = 24;

/** The squares of Euclid's algorithm on a rectangle of the given length and width: { side, count } for each division line. */
export function squaresOf(length, width) {
  const lines = [];
  let longer = length;
  let shorter = width;
  while (shorter > 0) {
    lines.push({ side: shorter, count: Math.floor(longer / shorter) });
    [longer, shorter] = [shorter, longer % shorter];
  }
  return lines;
}

const SCALE = 11; // pixels per unit of length
const LEFT = 52;
const TOP = 46;

const squaresSvg = () => {
  const graph = plane({ width: 720, height: 340, axes: false, grid: false, ticks: false });
  const lines = squaresOf(LENGTH, WIDTH);
  let startX = LEFT; // the corner of the part of the rectangle that is not yet cut into squares
  let startY = TOP;
  let alongLength = true; // the squares of a line run along the length at first, then along the width, and so on
  lines.forEach((line, index) => {
    const size = line.side * SCALE;
    const isLast = index === lines.length - 1;
    for (let copy = 0; copy < line.count; copy += 1) {
      const x = alongLength ? startX + copy * size : startX;
      const y = alongLength ? startY : startY + copy * size;
      graph.raw(`<rect class="${isLast ? 'shade' : 'box'}" x="${x}" y="${y}" width="${size}" height="${size}"/>`);
      if (isLast) graph.raw(`<rect class="line" x="${x}" y="${y}" width="${size}" height="${size}"/>`);
      graph.note(x + size / 2, y + size / 2 + 9, String(line.side), { cls: 'big', anchor: 'middle' });
    }
    if (alongLength) startX += line.count * size; else startY += line.count * size;
    alongLength = !alongLength;
  });
  return graph.svg({
    id: 'divisibility-euclid-squares',
    title: 'A rectangle 56 long and 24 wide cut into squares by Euclid\'s algorithm',
    desc: 'A rectangle 56 units long and 24 units wide. Two squares of side 24 sit side by side at the left, taking up 48 of the 56 units. A strip 8 units wide and 24 units tall is left at the right, and it is cut into three squares of side 8, one above the other. Each square is labelled with its side. The smallest squares, of side 8, are shaded.',
  });
};

export const FIGURES = {
  // ---- lesson 2: Euclid's algorithm as squares ----
  'divisibility-euclid-squares': squaresSvg,
};
