// The magic square puzzle (games/magic-square.html): a 3 by 3 square whose rows, columns and both diagonals all add to the
// same total. Every 3 by 3 magic square is fixed by three numbers (the middle c, and p and q), so the generator makes one
// from those and hides cells, keeping enough clues that there is exactly one way to finish it.
import { seededRandom, randomInt, shuffled, rankOf } from './puzzle-common.mjs';

/** Each cell as c, p and q multiples, in reading order: cell = a*c + b*p + d*q for [a, b, d]. */
export const CELL_FORMULAS = /** @type {const} */ ([
  [1, 1, 0], [1, -1, -1], [1, 0, 1],
  [1, -1, 1], [1, 0, 0], [1, 1, -1],
  [1, 0, -1], [1, 1, 1], [1, -1, 0],
]);

/** How hard each level is: the size of the numbers and how many cells are given. */
export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { middle: [5, 12], spread: 4, givens: 5, showTotal: true },
  medium: { middle: [10, 40], spread: 9, givens: 4, showTotal: false },
  hard: { middle: [20, 90], spread: 20, givens: 3, showTotal: false },
});

/**
 * @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, cells: number[], given: boolean[], total: number, showTotal: boolean }} MagicSquare
 */

/** The nine numbers of the square with these three numbers. @param {number} c @param {number} p @param {number} q */
export const squareFrom = (c, p, q) => CELL_FORMULAS.map(([a, b, d]) => a * c + b * p + d * q);

/** Do the rows, columns and both diagonals of nine numbers all add to the same total? Returns the total, or null. @param {readonly number[]} cells */
export function magicTotal(cells) {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const totals = lines.map((line) => line.reduce((sum, index) => sum + cells[index], 0));
  return totals.every((total) => total === totals[0]) ? totals[0] : null;
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {MagicSquare} */
export function makeMagicSquare(level, seed) {
  const settings = LEVEL_SETTINGS[level];
  const random = seededRandom(seed);
  for (let attempt = 0; attempt < 2000; attempt += 1) {
    const c = randomInt(random, settings.middle[0], settings.middle[1]);
    const p = randomInt(random, -settings.spread, settings.spread);
    const q = randomInt(random, -settings.spread, settings.spread);
    const cells = squareFrom(c, p, q);
    if (new Set(cells).size !== 9 || Math.min(...cells) < 1) continue;
    // Choose cells to give. Three clues that do not pin down c, p and q leave more than one square, so try again.
    for (let tries = 0; tries < 40; tries += 1) {
      const chosen = shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8], random).slice(0, settings.givens);
      if (rankOf(chosen.map((index) => [...CELL_FORMULAS[index]])) !== 3) continue;
      const given = cells.map((_, index) => chosen.includes(index));
      return { level, seed, cells, given, total: 3 * c, showTotal: settings.showTotal };
    }
  }
  throw new Error('magic-square: no puzzle found');
}

/**
 * Is each typed cell right? An empty or wrong entry is false. A given cell is always right.
 * @param {MagicSquare} puzzle @param {readonly (number | null)[]} typed
 */
export const cellsRight = (puzzle, typed) => puzzle.cells.map((answer, index) => puzzle.given[index] || typed[index] === answer);

/** The first empty or wrong cell, for a hint, or -1 when the square is finished. @param {MagicSquare} puzzle @param {readonly (number | null)[]} typed */
export const firstUnfinished = (puzzle, typed) => cellsRight(puzzle, typed).findIndex((right) => !right);
