// The maths word search (games/word-search.html): a puzzle maker and the checks for a word a player selects, with
// no page in them, so the unit tests can run them. The words come from the page (built from the site's glossary,
// src/starters/word-bank.mjs). A puzzle is fixed by its code (topic, level and a number), so a teacher can make the same
// puzzle again to get its answers.

export const MIXED = 'mixed';
export const GRID_SIZE = 14;
export const WORDS_PER_PUZZLE = 12;

/** Easier puzzles read left to right, top to bottom, or diagonally down; harder ones also go backwards. [rowStep, columnStep] */
export const LEVELS = /** @type {const} */ ({
  easier: [[0, 1], [1, 0], [1, 1]],
  harder: [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]],
});

/** A small, fast, repeatable random number maker (mulberry32): the same seed gives the same sequence. @param {number} seed */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** @template T @param {readonly T[]} items @param {() => number} random */
function shuffled(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * @typedef {{ word: string, row: number, column: number, rowStep: number, columnStep: number }} Placement
 * @typedef {{ topic: string, level: keyof typeof LEVELS, seed: number, grid: string[][], placements: Placement[], words: string[] }} Puzzle
 */

/**
 * Makes a puzzle: up to twelve of the given words hidden in a 14 by 14 grid, the gaps filled with random capitals.
 * @param {readonly string[]} wordPool capital letters only @param {string} topic the topic's id, kept in the puzzle's code
 * @param {keyof typeof LEVELS} level @param {number} seed
 * @returns {Puzzle}
 */
export function makePuzzle(wordPool, topic, level, seed) {
  const random = seededRandom(seed);
  const directions = LEVELS[level];
  if (!directions) throw new RangeError(`unknown level ${level}`);
  /** @type {(string | null)[][]} */
  const cells = Array.from({ length: GRID_SIZE }, () => Array.from({ length: GRID_SIZE }, () => null));
  /** @type {Placement[]} */
  const placements = [];
  // A random choice of words, none inside another (so a word is never found by accident), longest placed first.
  const candidates = shuffled([...new Set(wordPool)].filter((word) => /^[A-Z]+$/.test(word) && word.length <= GRID_SIZE), random);
  const chosen = [];
  for (const word of candidates) {
    if (chosen.length === WORDS_PER_PUZZLE) break;
    if (chosen.some((other) => other.includes(word) || word.includes(other))) continue;
    chosen.push(word);
  }
  chosen.sort((a, b) => b.length - a.length);
  // Directions are dealt out in turn (a shuffled round of all of them each time round) so no direction dominates, and of the
  // places a word fits in its direction the one that crosses the most letters already there is taken, so words cross.
  /** @type {(readonly [number, number])[]} */
  let dealt = [];
  for (const word of chosen) {
    if (dealt.length === 0) dealt = shuffled(directions, random);
    const first = /** @type {readonly [number, number]} */ (dealt.pop());
    // The dealt direction first; if the word will not fit that way, any other the level allows.
    const order = [first, ...shuffled(directions.filter((direction) => direction !== first), random)];
    /** @type {{ row: number, column: number, crossings: number }[]} */
    let fitting = [];
    let rowStep = 0;
    let columnStep = 0;
    for ([rowStep, columnStep] of order) {
      fitting = [];
      for (let row = 0; row < GRID_SIZE; row += 1) {
        for (let column = 0; column < GRID_SIZE; column += 1) {
          const lastRow = row + rowStep * (word.length - 1);
          const lastColumn = column + columnStep * (word.length - 1);
          if (lastRow < 0 || lastRow >= GRID_SIZE || lastColumn < 0 || lastColumn >= GRID_SIZE) continue;
          let crossings = 0;
          let fits = true;
          for (let i = 0; i < word.length && fits; i += 1) {
            const here = cells[row + rowStep * i][column + columnStep * i];
            if (here === null) continue;
            if (here === word[i]) crossings += 1;
            else fits = false;
          }
          if (fits) fitting.push({ row, column, crossings });
        }
      }
      if (fitting.length > 0) break;
    }
    if (fitting.length === 0) continue;
    const most = Math.max(...fitting.map((place) => place.crossings));
    // Cross when there is a place to, most of the time, but not always: a few words stand alone.
    const wanted = most > 0 && random() < 0.75 ? fitting.filter((place) => place.crossings === most) : fitting.filter((place) => place.crossings === 0);
    const pool = wanted.length > 0 ? wanted : fitting;
    const { row, column } = pool[Math.floor(random() * pool.length)];
    for (let i = 0; i < word.length; i += 1) cells[row + rowStep * i][column + columnStep * i] = word[i];
    placements.push({ word, row, column, rowStep, columnStep });
  }
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // Fill the gaps, and fill them again if the random letters happen to spell a listed word a second time.
  /** @type {string[][]} */
  let grid = [];
  for (let fill = 0; fill < 60; fill += 1) {
    const fillRandom = fill === 0 ? random : seededRandom(seed * 31 + fill);
    grid = cells.map((line) => line.map((cell) => cell ?? letters[Math.floor(fillRandom() * letters.length)]));
    if (placements.every((placement) => occurrences(grid, placement.word, directions) === 1)) break;
  }
  const words = placements.map((placement) => placement.word).sort();
  return { topic, level, seed, grid, placements, words };
}

/** Where each placed word's letters are, as "row,column" keys, for showing the answers. @param {Placement[]} placements */
export function answerCells(placements) {
  const keys = new Set();
  for (const { word, row, column, rowStep, columnStep } of placements) {
    for (let i = 0; i < word.length; i += 1) keys.add(`${row + rowStep * i},${column + columnStep * i}`);
  }
  return keys;
}

/**
 * How many times a word can be read in a grid, in the given directions (all eight by default): 1 for a word hidden once
 * and nowhere else.
 * @param {string[][]} grid @param {string} word @param {readonly (readonly number[])[]} directions
 */
export function occurrences(grid, word, directions = LEVELS.harder) {
  let found = 0;
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let column = 0; column < GRID_SIZE; column += 1) {
      for (const [rowStep, columnStep] of directions) {
        let match = true;
        for (let i = 0; i < word.length && match; i += 1) {
          const r = row + rowStep * i;
          const c = column + columnStep * i;
          match = r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE && grid[r][c] === word[i];
        }
        if (match) found += 1;
      }
    }
  }
  return found;
}

/**
 * The cells in a straight line from one cell to another (across, down or on a diagonal), both included; null when the two
 * are not in line or are the same cell. Used for a player's selection.
 * @param {{ row: number, column: number }} from @param {{ row: number, column: number }} to
 * @returns {{ row: number, column: number }[] | null}
 */
export function lineBetween(from, to) {
  const rowGap = to.row - from.row;
  const columnGap = to.column - from.column;
  if (rowGap === 0 && columnGap === 0) return null;
  if (rowGap !== 0 && columnGap !== 0 && Math.abs(rowGap) !== Math.abs(columnGap)) return null;
  const length = Math.max(Math.abs(rowGap), Math.abs(columnGap));
  const rowStep = Math.sign(rowGap);
  const columnStep = Math.sign(columnGap);
  return Array.from({ length: length + 1 }, (_, i) => ({ row: from.row + rowStep * i, column: from.column + columnStep * i }));
}

/**
 * The listed word a selection spells, read either way along the line (a player may drag from either end), or null.
 * @param {string[][]} grid @param {{ row: number, column: number }[]} line @param {readonly string[]} words
 */
export function wordSelected(grid, line, words) {
  const forwards = line.map(({ row, column }) => grid[row][column]).join('');
  const backwards = [...forwards].reverse().join('');
  return words.find((word) => word === forwards || word === backwards) ?? null;
}

/** The code that names a puzzle, such as "shape-easier-48213", and its reverse. @param {Puzzle} puzzle */
export const puzzleCode = (puzzle) => `${puzzle.topic}-${puzzle.level}-${puzzle.seed}`;

/** @param {string} code @param {readonly string[]} topicIds the topics the page offers @returns {{ topic: string, level: keyof typeof LEVELS, seed: number } | null} */
export function parsePuzzleCode(code, topicIds) {
  const match = /^([a-z]+)-(easier|harder)-(\d{1,9})$/.exec(code);
  if (!match) return null;
  const [, topic, level, seed] = match;
  if (topic !== MIXED && !topicIds.includes(topic)) return null;
  return { topic, level: /** @type {keyof typeof LEVELS} */ (level), seed: Number(seed) };
}
