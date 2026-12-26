// Figures for the Further Pure "Subgroups, Lagrange and isomorphism" page (src/pages/courses/further-pure/subgroups-isomorphism.html).
//
// One lesson picture, drawn for lesson 2: two rows of squares that show why rs = sr^3. Row 1 starts, reflects, then turns. Row 2
// starts, turns three times, then reflects. The corner numbers are not typed in: each move is applied to the corners here, and the
// unit test checks them against its own independent version. The drawing is movesPicture() from the Groups page's figure.
import { plane } from '../../alevel/figure-lib.mjs';
import { movesPicture } from './groups.mjs';

/** Which corner (1 to 4) sits at each place of the square. */
export const START = { topLeft: 1, bottomLeft: 2, bottomRight: 3, topRight: 4 };
/** A quarter turn anticlockwise: top left goes to bottom left, and so on round the square. */
export const turn = (corners) => ({ topLeft: corners.topRight, bottomLeft: corners.topLeft, bottomRight: corners.bottomLeft, topRight: corners.bottomRight });
/** Reflect in the line through the top left and bottom right places: the other two swap. */
export const reflect = (corners) => ({ ...corners, bottomLeft: corners.topRight, topRight: corners.bottomLeft });

const afterReflecting = reflect(START);
const afterThreeTurns = turn(turn(turn(START)));
/** The three pictures of each row, and the name of the move on each arrow. */
export const ROWS = [
  { corners: [START, afterReflecting, turn(afterReflecting)], moves: ['s', 'r'] },
  { corners: [START, afterThreeTurns, reflect(afterThreeTurns)], moves: ['r\u00b3', 's'] },
];

const inWords = ({ topLeft, topRight, bottomRight, bottomLeft }) => `${topLeft} is top left, ${topRight} top right, ${bottomRight} bottom right and ${bottomLeft} bottom left`;

/** The cosets of H = {0, 6, 12, 18} in addition modulo 24, one row for each: row a holds a + h for every h in H. */
export const MODULUS = 24;
export const SUBGROUP = Object.freeze([0, 6, 12, 18]);
export const COSETS = Array.from({ length: MODULUS / SUBGROUP.length }, (_, a) => SUBGROUP.map((h) => (a + h) % MODULUS));

const CELL = { width: 82, height: 54 };
const GRID = { left: 108, top: 68 };

function cosetsPicture() {
  const right = GRID.left + CELL.width * SUBGROUP.length;
  const bottom = GRID.top + CELL.height * COSETS.length;
  const p = plane({ width: 560, height: bottom + 52, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });
  const words = (x, y, value, anchor = 'middle') => p.raw(`<text class="svg-t" x="${x}" y="${y}" text-anchor="${anchor}">${value}</text>`);
  COSETS.forEach((coset, a) => {
    const y = GRID.top + a * CELL.height;
    p.raw(`<g data-row="${a}" data-coset="${coset.join(',')}">`);
    if (a % 2 === 0) p.raw(`<rect class="shade" x="${GRID.left}" y="${y}" width="${right - GRID.left}" height="${CELL.height}"/>`);
    coset.forEach((value, column) => {
      const x = GRID.left + column * CELL.width;
      p.raw(`<rect class="line" fill="none" x="${x}" y="${y}" width="${CELL.width}" height="${CELL.height}"/>`);
      words(x + CELL.width / 2, y + 36, value);
    });
    words(GRID.left - 14, y + 36, a === 0 ? 'H' : `${a} + H`, 'end');
    p.raw('</g>');
  });
  // a brace over the columns and one down the rows
  p.raw(`<path class="line" fill="none" d="M${GRID.left} ${GRID.top - 6} v-12 H${right} v12 M${(GRID.left + right) / 2} ${GRID.top - 18} v-8"/>`);
  words((GRID.left + right) / 2, GRID.top - 36, `${SUBGROUP.length} in each coset`);
  p.raw(`<path class="line" fill="none" d="M${right + 6} ${GRID.top} h12 V${bottom} h-12 M${right + 18} ${(GRID.top + bottom) / 2} h8"/>`);
  words(right + 66, (GRID.top + bottom) / 2 - 8, COSETS.length);
  words(right + 66, (GRID.top + bottom) / 2 + 26, 'cosets');
  words((GRID.left + right) / 2, bottom + 40, `${COSETS.length} \u00d7 ${SUBGROUP.length} = ${MODULUS}`);
  return p.svg({
    id: 'subgroups-isomorphism-cosets',
    title: 'The six cosets of the subgroup 0, 6, 12, 18 fill addition modulo 24',
    desc: `A grid of ${COSETS.length} rows and ${SUBGROUP.length} columns. ${COSETS.map((coset, a) => `Row ${a + 1}, labelled ${a === 0 ? 'H' : `${a} + H`}: ${coset.join(', ')}.`).join(' ')} Every number from 0 to ${MODULUS - 1} appears once. A brace over the columns reads ${SUBGROUP.length} in each coset, a brace down the rows reads ${COSETS.length} cosets, and below is written ${COSETS.length} times ${SUBGROUP.length} equals ${MODULUS}.`,
  });
}

export const FIGURES = {
  // ---- lesson 3: the cosets as equal rows that fill the group ----
  'subgroups-isomorphism-cosets': () => cosetsPicture(),

  // ---- lesson 2: reflect then turn, against turn three times then reflect ----
  'subgroups-isomorphism-square-moves': () => movesPicture({
    rows: ROWS,
    placeAngles: { topLeft: -135, bottomLeft: 135, bottomRight: 45, topRight: -45 },
    mirrorAngles: [-135, 45],
    mirrorRadius: [78, 78],
    id: 'subgroups-isomorphism-square-moves',
    title: 'Two ways to move a square that end with the corners in the same places',
    desc: `Two rows of three squares with numbered corners, joined by arrows. Both rows start with the same square: ${inWords(START)}. In row 1 the first arrow is the reflection s: ${inWords(ROWS[0].corners[1])}. The second arrow is the quarter turn r: ${inWords(ROWS[0].corners[2])}. In row 2 the first arrow is three quarter turns, r cubed: ${inWords(ROWS[1].corners[1])}. The second arrow is the reflection s: ${inWords(ROWS[1].corners[2])}. The last squares of the two rows match.`,
  }),
};
