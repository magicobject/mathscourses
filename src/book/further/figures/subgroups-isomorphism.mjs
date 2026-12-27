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

/** Lesson 5: addition modulo 4, and the numbers it is renamed to in multiplication modulo 5. RENAMED[k] is the new name of k. */
export const RENAMED = Object.freeze([1, 2, 4, 3]);
export const SMALL_TABLES = Object.freeze([
  { sign: '+', words: '+ modulo 4', headings: [0, 1, 2, 3], combine: (a, b) => (a + b) % 4 },
  { sign: '\u00d7', words: '\u00d7 modulo 5', headings: RENAMED, combine: (a, b) => (a * b) % 5 },
]);

/** A square cell for element number "kind" of either group: each has its own tint and its own small mark, so the pattern does not depend on colour. */
function patternCell(p, x, y, size, kind, value, table) {
  const fill = ['class="shade"', 'class="shade-hatch" fill="url(#hatch)"', 'class="box"', 'class="shade strip"'][kind];
  const place = `x="${x}" y="${y}" width="${size}" height="${size}"`;
  p.raw(`<rect ${fill} ${place}/><rect class="line" fill="none" data-table="${table}" data-kind="${kind}" data-value="${value}" ${place}/>`);
  const [markX, markY] = [x + size - 9, y + 9];
  const mark = [
    `<circle class="arrowhead" cx="${markX}" cy="${markY}" r="4.5"/>`,
    `<polygon class="arrowhead" points="${markX},${markY - 5} ${markX + 5},${markY + 4} ${markX - 5},${markY + 4}"/>`,
    `<rect class="arrowhead" x="${markX - 4}" y="${markY - 4}" width="8" height="8"/>`,
    `<polygon class="arrowhead" points="${markX - 5},${markY - 5} ${markX + 5},${markY - 5} ${markX},${markY + 4}"/>`,
  ][kind];
  p.raw(mark);
  p.note(x + size / 2 - 4, y + size / 2 + 13, String(value), { anchor: 'middle' });
}

function samePatternPicture() {
  const p = plane({ width: 540, height: 400, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });
  const size = 46;
  // the renaming, one pair for each element: the two boxes of a pair sit close, and the pairs well apart, so they do not read as one chain
  const [renamedSize, between] = [42, 20];
  RENAMED.forEach((newName, k) => {
    const x = 6 + k * 141;
    const from = x + renamedSize;
    patternCell(p, x, 14, renamedSize, k, k, 'old-name');
    p.raw(`<line class="line" x1="${from + 2}" y1="35" x2="${from + 8}" y2="35"/><polygon class="arrowhead" points="${from + 18},35 ${from + 7},29 ${from + 7},41"/>`);
    patternCell(p, from + between, 14, renamedSize, k, newName, 'new-name');
  });
  SMALL_TABLES.forEach(({ sign, words, headings, combine }, table) => {
    const [left, top] = [table === 0 ? 10 : 300, 140];
    p.note(left + 2.5 * size, 118, words, { anchor: 'middle' });
    p.note(left + size / 2, top + size / 2 + 5, sign, { anchor: 'middle' });
    headings.forEach((a, row) => {
      p.note(left + size * (row + 1.5), top + size / 2 + 5, String(a), { cls: 'alt', anchor: 'middle' });
      p.note(left + size / 2, top + size * (row + 1.5) + 13, String(a), { cls: 'alt', anchor: 'middle' });
      headings.forEach((b, column) => {
        const value = combine(a, b);
        patternCell(p, left + size * (column + 1), top + size * (row + 1), size, headings.indexOf(value), value, String(table));
      });
    });
    p.raw(`<path class="line" fill="none" d="M${left} ${top + size} H${left + 5 * size} M${left + size} ${top} V${top + 5 * size}"/>`);
  });
  const rows = ({ headings, combine }) => headings.map((a) => headings.map((b) => combine(a, b)).join(', ')).join('; ');
  return p.svg({
    id: 'subgroups-isomorphism-same-pattern',
    title: 'The table of addition modulo 4 and the table of multiplication modulo 5, with matching cells marked the same way',
    desc: `Along the highest part of the picture, arrows show the new name of each element: ${RENAMED.map((newName, k) => `${k} becomes ${newName}`).join(', ')}. Each pair has its own shading and its own small corner mark. Below are two tables side by side. The first is addition modulo 4, with headings 0, 1, 2, 3 and rows ${rows(SMALL_TABLES[0])}. The second is multiplication modulo 5, with headings in the order 1, 2, 4, 3 and rows ${rows(SMALL_TABLES[1])}. A cell of the second table has the same shading and mark as the cell in the same place in the first.`,
  });
}

/** Lesson 7: the reflections of a rectangle in the level line and in the upright line through its centre, and the half turn. */
export const flipLevel = (corners) => ({ topLeft: corners.bottomLeft, bottomLeft: corners.topLeft, bottomRight: corners.topRight, topRight: corners.bottomRight });
export const flipUpright = (corners) => ({ topLeft: corners.topRight, topRight: corners.topLeft, bottomLeft: corners.bottomRight, bottomRight: corners.bottomLeft });
export const halfTurn = (corners) => ({ topLeft: corners.bottomRight, bottomRight: corners.topLeft, topRight: corners.bottomLeft, bottomLeft: corners.topRight });

function rectangleMovesPicture() {
  const row = [START, flipLevel(START), flipUpright(flipLevel(START))];
  if (JSON.stringify(Object.entries(row[2]).sort()) !== JSON.stringify(Object.entries(halfTurn(START)).sort())) throw new Error('the two reflections must make the half turn');
  const p = plane({ width: 540, height: 284, left: 0, right: 0, top: 0, bottom: 0, axes: false, grid: false, ticks: false });
  const [halfWidth, halfHeight, y] = [50, 32, 100];
  const centres = [76, 270, 464];
  row.forEach((corners, index) => {
    const x = centres[index];
    const place = `x="${x - halfWidth}" y="${y - halfHeight}" width="${2 * halfWidth}" height="${2 * halfHeight}"`;
    p.raw(`<rect class="shade" ${place}/><rect class="line" fill="none" ${place}/>`);
    for (const [name, across, down] of [['topLeft', -1, -1], ['topRight', 1, -1], ['bottomLeft', -1, 1], ['bottomRight', 1, 1]]) {
      p.raw(`<text class="svg-t" data-rectangle="${index + 1}" data-place="${name}" x="${x + across * (halfWidth - 6)}" y="${y + down * halfHeight + (down < 0 ? -14 : 33)}" text-anchor="middle">${corners[name]}</text>`);
    }
  });
  // the mirror line of the move that comes next, and an arrow with its name
  const [level, upright] = centres;
  p.raw(`<line class="guide-dot" data-mirror="a" x1="${level - 62}" y1="${y}" x2="${level + 62}" y2="${y}"/><line class="guide-dot" data-mirror="b" x1="${upright}" y1="${y - 60}" x2="${upright}" y2="${y + 60}"/>`);
  ['a', 'b'].forEach((move, index) => {
    const [from, tip] = [centres[index] + 70, centres[index + 1] - 62];
    p.raw(`<line class="line" x1="${from}" y1="${y}" x2="${tip - 13}" y2="${y}"/><polygon class="arrowhead" points="${tip},${y} ${tip - 14},${y - 7} ${tip - 14},${y + 7}"/>`);
    p.note((from + tip) / 2, y - 18, move, { cls: 'alt', anchor: 'middle' });
  });
  p.note(76, 212, 'start', { anchor: 'middle' });
  p.note(532, 212, 'the same as', { anchor: 'end' });
  p.note(532, 252, 'the half turn c', { anchor: 'end' });
  const words = ({ topLeft, topRight, bottomRight, bottomLeft }) => `${topLeft}, ${topRight}, ${bottomRight}, ${bottomLeft}`;
  return p.svg({
    id: 'subgroups-isomorphism-rectangle-moves',
    title: 'A rectangle reflected in the horizontal line and then in the vertical line, which ends as a half turn would',
    desc: `Three rectangles in a row with numbered corners, joined by arrows. The corners are listed clockwise from the upper left. The first rectangle is the start: ${words(row[0])}. A dotted horizontal line through its centre is the mirror line of the reflection a. After a the corners are ${words(row[1])}. A dotted vertical line through the centre of the second rectangle is the mirror line of the reflection b. After b the corners are ${words(row[2])}. Under the last rectangle is written: the same as the half turn c.`,
  });
}

export const FIGURES = {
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

  // ---- lesson 3: the cosets as equal rows that fill the group ----
  'subgroups-isomorphism-cosets': () => cosetsPicture(),

  // ---- lesson 5: one pattern under two sets of names ----
  'subgroups-isomorphism-same-pattern': samePatternPicture,

  // ---- lesson 7: the two reflections of a rectangle make its half turn ----
  'subgroups-isomorphism-rectangle-moves': () => rectangleMovesPicture(),
};
