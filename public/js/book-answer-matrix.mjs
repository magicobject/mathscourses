// Answer checking for matrices (data-mode="matrix"). Pure functions with no DOM access.
// Design: docs/further-pure-engine-design.md ("Matrix grid", "Answer equivalence").
//
// This is a separate mode on purpose. book-answer.mjs matches() calls in here only when a question says data-mode="matrix"; a comma
// or a bar in any other answer is never read as a matrix.
//
// A matrix is written as text, one row after another: "3, -1 | 0, 2" is the matrix with rows (3, -1) and (0, 2). The matrix grid
// (book-matrix-grid.mjs) writes exactly this text into the question's answer box, and an author writes the key the same way
// in data-answers ("1/2, 0 | 0, 1; 0.5, 0 | 0, 1" gives two accepted keys, split on ";" like any other question).
//
// Each entry is judged on its own by the book's own matches(), in its "exact" mode (so an entry can be a whole number, a fraction, a
// negative, or a surd, exactly as in an exact-mode question); this file is handed that function, so it needs no import.
// A plain number exactly equal to the key is right whichever way it is written (0.5 or 2/4 for 1/2; owner decision, 9 Dec 2026),
// compared as exact fractions; a rounded decimal (0.333 for 1/3) is not.
// No entry is ever run as code. A matrix is 1 to 4 rows by 1 to 4 columns. The answer is never a scalar written outside the brackets.

export const MAX_SIDE = 4;
/** The most characters one box takes (the grid's maxlength, and the longest entry the build lets a key have). */
export const MAX_ENTRY_LENGTH = 12;
/** The whole matrix as text: up to 4 by 4 boxes of MAX_ENTRY_LENGTH, with their separators. Each entry still goes through matches(), with its own 200-character limit. */
const MAX_LENGTH = 260;
/** What the grid puts in place of a comma, bar or semicolon typed into one box, so it cannot make a different matrix. */
const STRAY = '�';
const NEAR = 1e-9;

/**
 * Read matrix text. Returns { ok: true, rows: string[][] } (entries trimmed, not yet read as numbers) or { ok: false, reason }
 * with reason one of: empty, too-long, bad-character, too-big, empty-cell, ragged.
 * @param {unknown} raw
 */
export function readMatrix(raw) {
  const text = String(raw ?? '');
  if (text.trim() === '') return { ok: false, reason: 'empty' };
  if (text.length > MAX_LENGTH) return { ok: false, reason: 'too-long' };
  if (text.includes(STRAY)) return { ok: false, reason: 'bad-character' };
  const rowTexts = text.split('|');
  if (rowTexts.length > MAX_SIDE) return { ok: false, reason: 'too-big' };
  const rows = rowTexts.map((row) => row.split(',').map((entry) => entry.trim()));
  if (rows.some((row) => row.length > MAX_SIDE)) return { ok: false, reason: 'too-big' };
  if (rows.some((row) => row.some((entry) => entry === ''))) return { ok: false, reason: 'empty-cell' };
  if (rows.some((row) => row.length !== rows[0].length)) return { ok: false, reason: 'ragged' };
  return { ok: true, rows };
}

/**
 * The canonical text for a grid of entries (rows of strings): "3, -1 | 0, 2". An entry holding a comma, bar or semicolon is written
 * with a stray mark that readMatrix refuses, so one box can never become two.
 * @param {string[][]} rows
 */
export function serializeMatrix(rows) {
  return rows.map((row) => row.map((entry) => String(entry).trim().replace(/[,|;]/g, STRAY)).join(', ')).join(' | ');
}

/** Throws an Error saying why `key` (a data-answers entry) cannot be a matrix answer key: used by the build. Returns the read matrix. */
export function checkMatrixKey(key) {
  const read = readMatrix(key);
  if (!read.ok) throw new Error(`matrix answer key "${key}" cannot be read (${read.reason})`);
  if (read.rows.some((row) => row.some((entry) => entry.length > MAX_ENTRY_LENGTH))) throw new Error(`matrix answer key "${key}" has an entry longer than ${MAX_ENTRY_LENGTH} characters, which a box in the grid cannot hold`);
  return read.rows;
}

/**
 * What the matrix functions need from the book: the book's own matches() for one entry, and its number reader.
 * @typedef {{ cellMatches: (typed: string, key: string, mode: 'exact' | 'value') => boolean, number: (text: string) => number | null }} Tools
 */

const toList = (answers) => (Array.isArray(answers) ? answers : answers === undefined || answers === null ? [] : [answers]);

/** Every readable key, as rows of entries. */
const readKeys = (answers) => toList(answers).map(readMatrix).filter((read) => read.ok).map((read) => read.rows);

const sameShape = (a, b) => a.length === b.length && a[0].length === b[0].length;

const PLAIN_NUMBER = String.raw`(?:\d+(?:\.\d+)?|\.\d+)`;
const PLAIN_FRACTION = new RegExp(String.raw`^(-?)(${PLAIN_NUMBER})(?:\s*/\s*(${PLAIN_NUMBER}))?$`);
const MAX_PLAIN_NUMBER_LENGTH = 200;

/** A non-negative decimal such as "0.25" as a whole-number fraction (25/100). */
const decimalAsFraction = (text) => {
  const [whole, decimals = ''] = text.split('.');
  return { numerator: BigInt(`${whole}${decimals}`), denominator: 10n ** BigInt(decimals.length) };
};

const greatestCommonDivisor = (a, b) => (b === 0n ? a : greatestCommonDivisor(b, a % b));

/**
 * A plain number typed as a whole number, a terminating decimal or a fraction of those ("3", "-0.25", "2/4"), as an exact fraction in
 * lowest terms with a positive denominator; null for anything else (a surd, a percentage, a mixed number, a division by zero).
 * Exact integer arithmetic, so no rounding can make two different values look equal.
 * @param {string} text
 * @returns {{ numerator: bigint, denominator: bigint } | null}
 */
export function exactFraction(text) {
  const trimmed = String(text).trim().replace(/\u2212/g, '-');
  if (trimmed.length > MAX_PLAIN_NUMBER_LENGTH) return null;
  const read = PLAIN_FRACTION.exec(trimmed);
  if (read === null) return null;
  const top = decimalAsFraction(read[2]);
  const bottom = read[3] === undefined ? { numerator: 1n, denominator: 1n } : decimalAsFraction(read[3]);
  if (bottom.numerator === 0n) return null;
  const numerator = (read[1] === '-' ? -1n : 1n) * top.numerator * bottom.denominator;
  const denominator = top.denominator * bottom.numerator;
  const divisor = greatestCommonDivisor(numerator < 0n ? -numerator : numerator, denominator) || 1n;
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

/** True when both texts are plain numbers (see exactFraction) of exactly the same value: 0.5 and 2/4 for 1/2, but never 0.333 for 1/3. */
export function sameExactValue(typed, key) {
  const typedFraction = exactFraction(typed);
  const keyFraction = exactFraction(key);
  return typedFraction !== null && keyFraction !== null && typedFraction.numerator === keyFraction.numerator && typedFraction.denominator === keyFraction.denominator;
}

/**
 * 'right' (the entry in exact form, or exactly equal to the key as a plain number: 0.5 and 2/4 are right for 1/2),
 * 'nearly' (the same value in another form, such as 50% for 1/2) or 'wrong'.
 */
const entryState = (typed, key, tools) => {
  if (sameExactValue(typed, key) || tools.cellMatches(typed, key, 'exact')) return 'right';
  return tools.cellMatches(typed, key, 'value') ? 'nearly' : 'wrong';
};

const stateGrid = (typed, key, tools) => typed.map((row, r) => row.map((entry, c) => entryState(entry, key[r][c], tools)));

/**
 * True when `input` is a matrix equal to one of `answers` entry by entry, each entry in exact form.
 * @param {Tools} tools
 */
export function matchesMatrix(input, answers, tools) {
  const typed = readMatrix(input);
  if (!typed.ok) return false;
  return readKeys(answers).some((key) => sameShape(typed.rows, key) && stateGrid(typed.rows, key, tools).every((row) => row.every((state) => state === 'right')));
}

/**
 * One state per entry, for marking the grid box by box after a check: { rows, cols, states } against the readable key of the same shape
 * with the most entries right, or null when the text cannot be read or no key has its shape.
 * @param {Tools} tools
 */
export function cellStates(input, answers, tools) {
  const typed = readMatrix(input);
  if (!typed.ok) return null;
  let best = null;
  for (const key of readKeys(answers).filter((candidate) => sameShape(typed.rows, candidate))) {
    const states = stateGrid(typed.rows, key, tools);
    const score = states.flat().filter((state) => state !== 'wrong').length;
    if (best === null || score > best.score) best = { score, states };
  }
  return best === null ? null : { rows: typed.rows.length, cols: typed.rows[0].length, states: best.states };
}

/**
 * For a matrix whose entries all have the right value but not all in the form asked for (50% for 1/2): the "nearly" message. Otherwise null.
 * @param {Tools} tools
 */
export function nearlyMessage(input, answers, tools) {
  const typed = readMatrix(input);
  if (!typed.ok) return null;
  const close = readKeys(answers).filter((key) => sameShape(typed.rows, key)).map((key) => stateGrid(typed.rows, key, tools).flat());
  const nearly = close.some((states) => states.every((state) => state !== 'wrong') && states.includes('nearly'));
  return nearly ? 'Right values! The question wants each entry in a different form (for example, a plain number, not a percentage). One more step.' : null;
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const sizeWords = (rows) => `${plural(rows.length, 'row')} and ${plural(rows[0].length, 'column')}`;

const READ_MESSAGES = {
  'empty-cell': 'Every box needs an entry. Write 0 where an entry is zero.',
  ragged: 'Every row needs the same number of entries.',
  'bad-character': 'A box has a comma, bar or semicolon in it. Each box holds one entry: write a decimal with a point, not a comma.',
  'too-big': `The answer is no bigger than ${MAX_SIDE} rows by ${MAX_SIDE} columns. Check how you have written it.`,
  'too-long': 'That is too long to be a matrix answer here. Check how you have written it.',
};

/** True when each entry of `typed` is the value of the entry `at(r, c)` of the key picks out. */
const everyEntry = (typed, at, tools) => typed.every((row, r) => row.every((entry, c) => {
  const other = at(r, c);
  return other !== undefined && tools.cellMatches(entry, other, 'value');
}));

/** The entry with its sign flipped, as text. */
const negate = (entry) => {
  if (entry.startsWith('-')) return entry.slice(1);
  return /[+-]/.test(entry) ? `-(${entry})` : `-${entry}`;
};

const isZero = (entry, tools) => tools.number(entry) === 0;

/** The same number k for every entry (typed = k times key), when there is one; otherwise null. Needs entries that are plain numbers. */
function commonFactor(typed, key, tools) {
  let factor = null;
  for (let r = 0; r < key.length; r += 1) {
    for (let c = 0; c < key[0].length; c += 1) {
      const wanted = tools.number(key[r][c]);
      const given = tools.number(typed[r][c]);
      if (wanted === null || given === null) return null;
      if (wanted === 0) { if (given !== 0) return null; continue; }
      const ratio = given / wanted;
      if (factor === null) factor = ratio;
      else if (Math.abs(ratio - factor) > NEAR * Math.max(1, Math.abs(factor))) return null;
    }
  }
  return factor === null || Math.abs(factor - 1) <= NEAR || factor === 0 ? null : factor;
}

/** The order (a permutation) in which the rows of `key` appear in `rows`, when they are the same rows in another order; otherwise null. */
function samePieces(rows, keyRows, tools) {
  const used = new Set();
  const order = [];
  for (const row of rows) {
    const at = keyRows.findIndex((candidate, index) => !used.has(index) && candidate.every((entry, c) => tools.cellMatches(row[c], entry, 'value')));
    if (at < 0) return null;
    used.add(at);
    order.push(at);
  }
  return order.every((place, index) => place === index) ? null : order;
}

const columnsOf = (rows) => rows[0].map((_, c) => rows.map((row) => row[c]));

/** Messages for a typed matrix of the same shape as one key, in order of how specific they are; null if none fits. */
function slipFor(typed, key, tools) {
  const entries = typed.length * typed[0].length;
  const flipped = key.map((row) => row.map(negate));
  const everyFlipped = everyEntry(typed, (r, c) => flipped[r][c], tools);
  if (everyFlipped && key.flat().some((entry) => !isZero(entry, tools))) return 'Every entry has the opposite sign to the right one. Check the signs.';
  if (typed.length === typed[0].length && !everyEntry(typed, (r, c) => key[r][c], tools) && everyEntry(typed, (r, c) => key[c][r], tools)) {
    return 'Your rows and columns are swapped. Rows run across the page and columns run down: check which way round the entries go.';
  }
  // The scalar-factor message talks about an inverse and its determinant, so it needs a matrix with at least 2 rows and 2 columns.
  const factor = typed.length >= 2 && typed[0].length >= 2 ? commonFactor(typed, key, tools) : null;
  if (factor !== null) return 'Every entry is the right one multiplied by the same number. Check the scalar factor: for an inverse, have you divided by the determinant?';
  if (samePieces(typed, key, tools)) return 'You have the right rows, but in the wrong order. Check which row comes first.';
  if (samePieces(columnsOf(typed), columnsOf(key), tools)) return 'You have the right columns, but in the wrong order. Check which column comes first.';
  const wrong = [];
  typed.forEach((row, r) => row.forEach((entry, c) => { if (entryState(entry, key[r][c], tools) === 'wrong') wrong.push([r, c]); }));
  if (wrong.length === 1 && entries > 1) {
    const [[r, c]] = wrong;
    if (tools.cellMatches(typed[r][c], negate(key[r][c]), 'value') && !isZero(key[r][c], tools)) return `Check the sign of the entry in row ${r + 1}, column ${c + 1}.`;
    return `Every other entry is right. Look again at the entry in row ${r + 1}, column ${c + 1}.`;
  }
  return null;
}

/**
 * A short nudge for a wrong matrix, or null (an ordinary wrong answer gets the book's usual message).
 * Common slips: a box left empty, ragged rows, a stray comma, a different size, every sign wrong, the transpose, every entry a
 * multiple of the right one (the determinant not divided by), the rows or columns in the wrong order, one entry wrong.
 * @param {Tools} tools
 */
export function feedback(input, answers, tools) {
  const typed = readMatrix(input);
  if (!typed.ok) return typed.reason === 'empty' ? null : READ_MESSAGES[typed.reason];
  const keys = readKeys(answers);
  if (keys.length === 0) return null;
  const sameSize = keys.filter((key) => sameShape(typed.rows, key));
  if (sameSize.length === 0) return `The answer is a matrix with ${sizeWords(keys[0])}. Yours has ${sizeWords(typed.rows)}.`;
  for (const key of sameSize) {
    const slip = slipFor(typed.rows, key, tools);
    if (slip) return slip;
  }
  return null;
}
