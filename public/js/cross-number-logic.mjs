// The cross-number puzzle (games/cross-number.html): a crossword where every answer is a number and every clue is a sum.
// The generator draws a grid of black and white squares, fills the white squares with digits, and writes each answer a clue
// that has exactly that value. Every clue is kept as its parts, so a test can work each one out again and check it.
import { seededRandom, randomInt, pick, shuffled, gcd, lcm, isPrime, ordinal } from './puzzle-common.mjs';

/** Bigger grids and harder clues at each level. maxRun is the longest answer (digits). */
export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { size: 5, maxRun: 3 },
  medium: { size: 6, maxRun: 4 },
  hard: { size: 7, maxRun: 4 },
});

/** @typedef {{ kind: string, [part: string]: number | string }} Clue */
/**
 * @typedef {{ label: number, direction: 'across' | 'down', row: number, column: number, length: number, value: number, clue: Clue, text: string }} Entry
 * @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, size: number, digits: (number | null)[][], labels: number[][], entries: Entry[] }} CrossNumber
 */

// ---------- Clues ----------

/** The number a clue stands for, worked out from its parts. @param {Clue} clue */
export function clueValue(clue) {
  const n = (/** @type {string} */ part) => /** @type {number} */ (clue[part]);
  switch (clue.kind) {
    case 'sum': return n('a') + n('b');
    case 'difference': return n('a') - n('b');
    case 'product': return n('a') * n('b');
    case 'double': return 2 * n('a');
    case 'half': return n('a') / 2;
    case 'square': return n('k') * n('k');
    case 'cube': return n('k') ** 3;
    case 'quotient': return n('a') / n('b');
    case 'percent': return (n('p') * n('b')) / 100;
    case 'prime': {
      const primes = [];
      for (let candidate = n('low') + 1; candidate < n('high'); candidate += 1) if (isPrime(candidate)) primes.push(candidate);
      if (primes.length !== 1) throw new Error('cross-number: a prime clue needs exactly one prime in range');
      return primes[0];
    }
    case 'multiplyAdd': return n('a') * n('b') + n('c');
    case 'multiplySubtract': return n('a') * n('b') - n('c');
    case 'squareAdd': return n('k') * n('k') + n('c');
    case 'squareSubtract': return n('k') * n('k') - n('c');
    case 'lcm': return lcm(n('a'), n('b'));
    case 'hcf': return gcd(n('a'), n('b'));
    case 'triangular': return (n('k') * (n('k') + 1)) / 2;
    default: throw new Error(`cross-number: unknown clue kind ${clue.kind}`);
  }
}

/** A clue as words, for the page. @param {Clue} clue */
export function clueText(clue) {
  const n = (/** @type {string} */ part) => /** @type {number} */ (clue[part]);
  switch (clue.kind) {
    case 'sum': return `${n('a')} + ${n('b')}`;
    case 'difference': return `${n('a')} − ${n('b')}`;
    case 'product': return `${n('a')} × ${n('b')}`;
    case 'double': return `Double ${n('a')}`;
    case 'half': return `Half of ${n('a')}`;
    case 'square': return `${n('k')} squared`;
    case 'cube': return `${n('k')} cubed`;
    case 'quotient': return `${n('a')} ÷ ${n('b')}`;
    case 'percent': return `${n('p')}% of ${n('b')}`;
    case 'prime': return `The prime number between ${n('low')} and ${n('high')}`;
    case 'multiplyAdd': return `${n('a')} × ${n('b')} + ${n('c')}`;
    case 'multiplySubtract': return `${n('a')} × ${n('b')} − ${n('c')}`;
    case 'squareAdd': return `${n('k')} squared, plus ${n('c')}`;
    case 'squareSubtract': return `${n('k')} squared, minus ${n('c')}`;
    case 'lcm': return `The lowest common multiple of ${n('a')} and ${n('b')}`;
    case 'hcf': return `The highest common factor of ${n('a')} and ${n('b')}`;
    case 'triangular': return `The ${ordinal(n('k'))} triangular number`;
    default: throw new Error(`cross-number: unknown clue kind ${clue.kind}`);
  }
}

const LARGEST = 9999;
/** Ways to clue a number, each returning the parts of a clue or null when it cannot clue that number. */
const MAKERS = /** @type {Record<string, (value: number, random: () => number) => Clue | null>} */ ({
  sum: (value, random) => { const a = randomInt(random, 1, value - 1); return { kind: 'sum', a, b: value - a }; },
  difference: (value, random) => { const b = randomInt(random, 1, Math.min(LARGEST - value, Math.max(9, value))); return b >= 1 ? { kind: 'difference', a: value + b, b } : null; },
  product: (value, random) => {
    const pairs = [];
    for (let a = 2; a * a <= value; a += 1) if (value % a === 0) pairs.push([a, value / a]);
    if (pairs.length === 0) return null;
    const [a, b] = pick(random, pairs);
    return random() < 0.5 ? { kind: 'product', a, b } : { kind: 'product', a: b, b: a };
  },
  double: (value) => (value % 2 === 0 ? { kind: 'double', a: value / 2 } : null),
  half: (value) => (2 * value <= LARGEST ? { kind: 'half', a: 2 * value } : null),
  square: (value) => { const k = Math.round(Math.sqrt(value)); return k * k === value && k >= 2 ? { kind: 'square', k } : null; },
  cube: (value) => { const k = Math.round(Math.cbrt(value)); return k ** 3 === value && k >= 2 ? { kind: 'cube', k } : null; },
  quotient: (value, random) => { const b = randomInt(random, 2, 9); return value * b <= LARGEST ? { kind: 'quotient', a: value * b, b } : null; },
  percent: (value, random) => {
    const options = [10, 20, 25, 50, 75].filter((p) => (value * 100) % p === 0 && (value * 100) / p <= LARGEST);
    if (options.length === 0) return null;
    const p = pick(random, options);
    return { kind: 'percent', p, b: (value * 100) / p };
  },
  prime: (value, random) => {
    if (!isPrime(value)) return null;
    let before = value - 1;
    while (before > 1 && !isPrime(before)) before -= 1;
    let after = value + 1;
    while (!isPrime(after)) after += 1;
    if (value - before < 2 || after - value < 2) return null;
    return { kind: 'prime', low: value - randomInt(random, 1, value - before - 1), high: value + randomInt(random, 1, after - value - 1) };
  },
  multiplyAdd: (value, random) => {
    const b = randomInt(random, 2, 9);
    const maxA = Math.floor((value - 1) / b);
    if (maxA < 2) return null;
    const a = randomInt(random, 2, maxA);
    return { kind: 'multiplyAdd', a, b, c: value - a * b };
  },
  multiplySubtract: (value, random) => {
    const b = randomInt(random, 2, 9);
    const minA = Math.floor(value / b) + 1;
    const a = randomInt(random, minA, minA + 12);
    return a * b <= LARGEST ? { kind: 'multiplySubtract', a, b, c: a * b - value } : null;
  },
  squareAdd: (value, random) => {
    const maxK = Math.floor(Math.sqrt(value - 1));
    if (maxK < 3) return null;
    const k = randomInt(random, 3, maxK);
    return { kind: 'squareAdd', k, c: value - k * k };
  },
  squareSubtract: (value, random) => {
    const minK = Math.floor(Math.sqrt(value)) + 1;
    const k = randomInt(random, minK, minK + 6);
    return k * k <= LARGEST ? { kind: 'squareSubtract', k, c: k * k - value } : null;
  },
  lcm: (value) => {
    const divisors = [];
    for (let d = 2; d < value; d += 1) if (value % d === 0) divisors.push(d);
    for (const a of divisors) for (const b of divisors) if (a < b && lcm(a, b) === value) return { kind: 'lcm', a, b };
    return null;
  },
  hcf: (value, random) => {
    const options = [];
    for (let p = 2; p <= 9; p += 1) for (let q = p + 1; q <= 9; q += 1) if (gcd(p, q) === 1 && value * q <= LARGEST) options.push([p, q]);
    if (options.length === 0) return null;
    const [p, q] = pick(random, options);
    return { kind: 'hcf', a: value * p, b: value * q };
  },
  triangular: (value) => { const k = Math.round((Math.sqrt(8 * value + 1) - 1) / 2); return (k * (k + 1)) / 2 === value && k >= 3 ? { kind: 'triangular', k } : null; },
});

const POOLS = /** @type {const} */ ({
  easy: ['sum', 'difference', 'product', 'double', 'half'],
  medium: ['difference', 'product', 'double', 'half', 'square', 'cube', 'quotient', 'percent', 'prime'],
  hard: ['product', 'quotient', 'percent', 'prime', 'multiplyAdd', 'multiplySubtract', 'squareAdd', 'squareSubtract', 'lcm', 'hcf', 'triangular', 'square', 'cube'],
});
/** Clues that suit only certain numbers: used first when they fit, so squares, primes and the like appear. */
const SPECIAL = new Set(['square', 'cube', 'prime', 'triangular']);

/** A clue whose value is exactly this number. @param {number} value @param {keyof typeof LEVEL_SETTINGS} level @param {() => number} random @returns {Clue} */
export function clueFor(value, level, random) {
  const options = shuffled(POOLS[level], random)
    .map((kind) => MAKERS[kind](value, random))
    .filter((clue) => clue !== null);
  const special = options.filter((clue) => SPECIAL.has(clue.kind));
  const chosen = special.length > 0 && random() < 0.7 ? special[0] : options[0];
  return chosen ?? /** @type {Clue} */ (MAKERS.sum(value, random));
}

// ---------- Grids ----------

/** The runs of white squares two or more long, across then down: [row, column, length]. @param {boolean[][]} white */
function runsOf(white) {
  const size = white.length;
  /** @type {{ direction: 'across' | 'down', row: number, column: number, length: number }[]} */
  const runs = [];
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      if (!white[row][column]) continue;
      if (column === 0 || !white[row][column - 1]) {
        let end = column;
        while (end + 1 < size && white[row][end + 1]) end += 1;
        if (end > column) runs.push({ direction: 'across', row, column, length: end - column + 1 });
      }
      if (row === 0 || !white[row - 1][column]) {
        let end = row;
        while (end + 1 < size && white[end + 1][column]) end += 1;
        if (end > row) runs.push({ direction: 'down', row, column, length: end - row + 1 });
      }
    }
  }
  return runs;
}

/** Is a pattern of squares a good grid? Every white square in an answer, no answer too long, all one piece, enough answers. @param {boolean[][]} white @param {number} maxRun */
export function isGoodGrid(white, maxRun) {
  const size = white.length;
  const runs = runsOf(white);
  if (runs.some((run) => run.length > maxRun)) return false;
  const covered = white.map((line) => line.map(() => false));
  for (const run of runs) {
    for (let i = 0; i < run.length; i += 1) covered[run.row + (run.direction === 'down' ? i : 0)][run.column + (run.direction === 'across' ? i : 0)] = true;
  }
  let whiteCount = 0;
  for (let row = 0; row < size; row += 1) for (let column = 0; column < size; column += 1) if (white[row][column]) { whiteCount += 1; if (!covered[row][column]) return false; }
  if (whiteCount < size * size * 0.5) return false;
  if (runs.length < size || runs.length > size * 2 + 2) return false;
  // All one piece.
  const start = white.flatMap((line, row) => line.map((cell, column) => (cell ? [row, column] : null))).find(Boolean);
  if (!start) return false;
  const seen = new Set([`${start[0]},${start[1]}`]);
  const stack = [start];
  while (stack.length > 0) {
    const [row, column] = /** @type {number[]} */ (stack.pop());
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const r = row + dr;
      const c = column + dc;
      if (r >= 0 && r < size && c >= 0 && c < size && white[r][c] && !seen.has(`${r},${c}`)) { seen.add(`${r},${c}`); stack.push([r, c]); }
    }
  }
  return seen.size === whiteCount;
}

/** A random good pattern of squares, turned symmetric about the middle. @param {number} size @param {number} maxRun @param {() => number} random */
function makePattern(size, maxRun, random) {
  for (let attempt = 0; attempt < 60000; attempt += 1) {
    const white = Array.from({ length: size }, () => Array.from({ length: size }, () => true));
    const blacks = randomInt(random, 2, Math.ceil(size * size * 0.22));
    for (let i = 0; i < blacks; i += 1) {
      const row = randomInt(random, 0, size - 1);
      const column = randomInt(random, 0, size - 1);
      white[row][column] = false;
      white[size - 1 - row][size - 1 - column] = false;
    }
    if (isGoodGrid(white, maxRun)) return white;
  }
  throw new Error('cross-number: no grid found');
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {CrossNumber} */
export function makeCrossNumber(level, seed) {
  const { size, maxRun } = LEVEL_SETTINGS[level];
  const random = seededRandom(seed);
  const white = makePattern(size, maxRun, random);
  const runs = runsOf(white);
  /** @type {number[][]} */
  const labels = white.map((line) => line.map(() => 0));
  let nextLabel = 0;
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      if (runs.some((run) => run.row === row && run.column === column)) { nextLabel += 1; labels[row][column] = nextLabel; }
    }
  }
  /** @type {(number | null)[][]} */
  let digits = [];
  /** @type {number[]} */
  let values = [];
  for (let attempt = 0; attempt < 80; attempt += 1) {
    digits = white.map((line) => line.map((cell) => (cell ? randomInt(random, 0, 9) : null)));
    for (const run of runs) digits[run.row][run.column] = randomInt(random, 1, 9); // no answer starts with 0
    values = runs.map((run) => {
      let value = 0;
      for (let i = 0; i < run.length; i += 1) value = value * 10 + /** @type {number} */ (digits[run.row + (run.direction === 'down' ? i : 0)][run.column + (run.direction === 'across' ? i : 0)]);
      return value;
    });
    // The run starts were set after the other digits, but a square can start two answers: set again so both agree.
    if (new Set(values).size === values.length) break;
  }
  const entries = runs.map((run, index) => {
    const clue = clueFor(values[index], level, random);
    return { label: labels[run.row][run.column], direction: run.direction, row: run.row, column: run.column, length: run.length, value: values[index], clue, text: clueText(clue) };
  });
  return { level, seed, size, digits, labels, entries };
}

/**
 * Which squares are right? Black squares always are. @param {CrossNumber} puzzle @param {readonly (readonly (string)[])[]} typed
 */
export const squaresRight = (puzzle, typed) => puzzle.digits.map((line, row) => line.map((digit, column) => digit === null || typed[row][column] === String(digit)));
