// The sudoku puzzle (games/sudoku.html): 4 by 4, 6 by 6 and 9 by 9. The generator fills a grid, then rubs out digits one at a
// time, keeping each one rubbed out only if the puzzle still has exactly one solution (checked by counting solutions).
import { seededRandom, shuffled } from './puzzle-common.mjs';

export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { size: 4, boxRows: 2, boxCols: 2, givens: 8 },
  medium: { size: 6, boxRows: 2, boxCols: 3, givens: 16 },
  hard: { size: 9, boxRows: 3, boxCols: 3, givens: 32 },
});

/** @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, size: number, boxRows: number, boxCols: number, solution: number[], given: boolean[] }} Sudoku */

/**
 * Counts the ways to finish a grid (stopping at limit) and keeps the first one found. Digits are tried in a random order when a
 * random function is given, which is how the full grid is made. @param {readonly number[]} start 0 for an empty square
 */
export function search(start, size, boxRows, boxCols, limit, random) {
  const cells = [...start];
  const boxOf = (/** @type {number} */ index) => Math.floor(Math.floor(index / size) / boxRows) * (size / boxCols) + Math.floor((index % size) / boxCols);
  const used = (/** @type {number} */ index) => {
    let mask = 0;
    const row = Math.floor(index / size);
    const column = index % size;
    for (let other = 0; other < cells.length; other += 1) {
      if (cells[other] && (Math.floor(other / size) === row || other % size === column || boxOf(other) === boxOf(index))) mask |= 1 << cells[other];
    }
    return mask;
  };
  let count = 0;
  /** @type {number[] | null} */
  let first = null;
  const walk = () => {
    let bestIndex = -1;
    let bestOptions = /** @type {number[]} */ ([]);
    for (let index = 0; index < cells.length; index += 1) {
      if (cells[index]) continue;
      const mask = used(index);
      const options = [];
      for (let digit = 1; digit <= size; digit += 1) if (!(mask & (1 << digit))) options.push(digit);
      if (bestIndex === -1 || options.length < bestOptions.length) { bestIndex = index; bestOptions = options; }
      if (options.length === 0) return;
    }
    if (bestIndex === -1) { count += 1; first ??= [...cells]; return; }
    for (const digit of random ? shuffled(bestOptions, random) : bestOptions) {
      cells[bestIndex] = digit;
      walk();
      cells[bestIndex] = 0;
      if (count >= limit) return;
    }
  };
  walk();
  return { count, first };
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {Sudoku} */
export function makeSudoku(level, seed) {
  const { size, boxRows, boxCols, givens } = LEVEL_SETTINGS[level];
  const random = seededRandom(seed);
  const solution = /** @type {number[]} */ (search(new Array(size * size).fill(0), size, boxRows, boxCols, 1, random).first);
  const cells = [...solution];
  let left = size * size;
  for (const index of shuffled(cells.map((_, i) => i), random)) {
    if (left <= givens) break;
    const kept = cells[index];
    cells[index] = 0;
    if (search(cells, size, boxRows, boxCols, 2).count === 1) left -= 1;
    else cells[index] = kept;
  }
  return { level, seed, size, boxRows, boxCols, solution, given: cells.map((cell) => cell !== 0) };
}

/** Which squares are right? Given squares always are. @param {Sudoku} puzzle @param {readonly string[]} typed */
export const squaresRight = (puzzle, typed) => puzzle.solution.map((digit, index) => puzzle.given[index] || typed[index].trim() === String(digit));
