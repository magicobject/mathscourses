// The number pyramid puzzle (games/number-pyramid.html): each brick is the sum of the two bricks under it. The generator
// picks the bottom row, works out every brick, and gives just enough bricks that there is exactly one way to finish.
import { seededRandom, randomInt, shuffled, rankOf } from './puzzle-common.mjs';

/** More rows and bigger numbers at each level, and the fewest bricks that still give one answer (one for each base brick). */
export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { rows: 3, base: [1, 9] },
  medium: { rows: 4, base: [1, 15] },
  hard: { rows: 5, base: [2, 30] },
});

/**
 * Row 0 is the bottom row (rows bricks wide) and the last row is the single top brick.
 * @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, rows: number, values: number[][], given: boolean[][] }} NumberPyramid
 */

/** Pascal's triangle entry: how many times base brick j + t counts toward the brick in row k. @param {number} n @param {number} k */
function choose(n, k) {
  let result = 1;
  for (let i = 1; i <= k; i += 1) result = (result * (n - k + i)) / i;
  return Math.round(result);
}

/** Every brick as a sum of the bottom row: the numbers of each base brick it is made from. @param {number} rows @param {number} row @param {number} column */
export function coefficients(rows, row, column) {
  const vector = new Array(rows).fill(0);
  for (let t = 0; t <= row; t += 1) vector[column + t] = choose(row, t);
  return vector;
}

/** Every brick's value from the bottom row. @param {readonly number[]} base */
export function pyramidFromBase(base) {
  const values = [[...base]];
  for (let row = 1; row < base.length; row += 1) {
    values.push(values[row - 1].slice(0, -1).map((brick, column) => brick + values[row - 1][column + 1]));
  }
  return values;
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {NumberPyramid} */
export function makeNumberPyramid(level, seed) {
  const { rows, base: range } = LEVEL_SETTINGS[level];
  const random = seededRandom(seed);
  const base = Array.from({ length: rows }, () => randomInt(random, range[0], range[1]));
  const values = pyramidFromBase(base);
  /** @type {{ row: number, column: number }[]} */
  const all = values.flatMap((line, row) => line.map((_, column) => ({ row, column })));
  for (let tries = 0; tries < 500; tries += 1) {
    const chosen = shuffled(all, random).slice(0, rows);
    if (chosen.every((brick) => brick.row === 0)) continue; // only the bottom row given: nothing to work out
    if (rankOf(chosen.map((brick) => coefficients(rows, brick.row, brick.column))) !== rows) continue;
    const given = values.map((line, row) => line.map((_, column) => chosen.some((brick) => brick.row === row && brick.column === column)));
    return { level, seed, rows, values, given };
  }
  throw new Error('number-pyramid: no puzzle found');
}

/**
 * Which bricks are right? Given bricks always are. @param {NumberPyramid} puzzle @param {readonly (readonly (number | null)[])[]} typed
 */
export const bricksRight = (puzzle, typed) => puzzle.values.map((line, row) => line.map((answer, column) => puzzle.given[row][column] || typed[row][column] === answer));

/** The first unfinished brick, working up from the bottom, or null. @param {NumberPyramid} puzzle @param {readonly (readonly (number | null)[])[]} typed */
export function nextHint(puzzle, typed) {
  const right = bricksRight(puzzle, typed);
  for (let row = 0; row < puzzle.rows; row += 1) {
    for (let column = 0; column < puzzle.rows - row; column += 1) if (!right[row][column]) return { row, column };
  }
  return null;
}
